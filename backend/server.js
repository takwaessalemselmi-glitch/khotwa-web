const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const jsonServer = require('json-server');
const nodemailer = require('nodemailer');

const ROOT = __dirname;
const DB_FILE = path.join(ROOT, 'db.json');
const FRONTEND_DIR = path.join(ROOT, '..', 'frontend');

// Load optional backend/.env without extra dependencies
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const server = jsonServer.create();
const router = jsonServer.router(DB_FILE);
const middlewares = jsonServer.defaults({ static: FRONTEND_DIR });

server.use(middlewares);
server.use(jsonServer.bodyParser);

// In-memory OTP store: key = `${purpose}:${email}`
const otpStore = new Map();
const MAX_RESENDS = 3; // 1 initial send + up to 3 resends
const OTP_TTL_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 15 * 1000;

function normEmail(e) {
  return String(e || '').trim().toLowerCase();
}

function isValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

async function sendEmail(to, code, purpose, lang) {
  const isFr = lang === 'fr';
  const subject = purpose === 'reset'
    ? (isFr ? 'Khotwa — Code de réinitialisation du mot de passe' : 'خطوة — كود استرجاع كلمة السر')
    : (isFr ? 'Khotwa — Code de vérification de votre inscription' : 'خطوة — كود تفعيل حسابك');
  const html = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #d9ece8;border-radius:12px">
        <h2 style="color:#1D3557;margin-top:0">Khotwa (خطوة)</h2>
        <p>Voici votre code de vérification à 6 chiffres (valable 10 minutes) :</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;background:#eaf3ef;color:#1D3557;padding:14px;text-align:center;border-radius:10px">${code}</div>
        <p style="color:#5c6f84;font-size:12px;margin-top:16px">Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
      </div>`
    : `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #d9ece8;border-radius:12px">
        <h2 style="color:#1D3557;margin-top:0">خطوة — Khotwa</h2>
        <p>هذا كود التثبّت الخاص بيك (صالح لمدة 10 دقايق):</p>
        <div dir="ltr" style="font-size:28px;font-weight:800;letter-spacing:6px;background:#eaf3ef;color:#1D3557;padding:14px;text-align:center;border-radius:10px">${code}</div>
        <p style="color:#5c6f84;font-size:12px;margin-top:16px">كان ما طلبتش الكود هذا، تجاهل الرسالة.</p>
      </div>`;

  // Option 0: Automated test mode only (never set in normal app usage)
  if (process.env.OTP_DEV_MODE === 'true') {
    console.log(`[OTP ${purpose}] ${to} -> ${code}`);
    return { delivery: 'dev', devCode: code };
  }

  // Option 1: Gmail or Custom SMTP via nodemailer (sends to ANY email address)
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    await transporter.sendMail({
      from: process.env.MAIL_FROM || `Khotwa <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    });
    return { delivery: 'email' };
  }

  // Option 2: Resend HTTP API
  if (process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'Khotwa <onboarding@resend.dev>',
        to: [to],
        subject,
        html
      })
    });
    if (!r.ok) throw new Error('Resend API error: ' + r.status);
    return { delivery: 'email' };
  }

  // Option 3: Brevo HTTP API
  if (process.env.BREVO_API_KEY) {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'Khotwa', email: process.env.MAIL_FROM || 'no-reply@khotwa.tn' },
        to: [{ email: to }],
        subject,
        htmlContent: html
      })
    });
    if (!r.ok) throw new Error('Brevo API error: ' + r.status);
    return { delivery: 'email' };
  }

  const err = new Error(
    isFr
      ? 'Service e-mail non configuré. Ajoutez SMTP_USER et SMTP_PASS dans backend/.env.'
      : 'خدمة البريد الإلكتروني غير مفعّلة. أضف SMTP_USER و SMTP_PASS في ملف backend/.env.'
  );
  err.statusCode = 503;
  throw err;
}

server.post('/api/auth/send-otp', async (req, res) => {
  try {
    const email = normEmail(req.body && req.body.email);
    const purpose = (req.body && req.body.purpose) === 'reset' ? 'reset' : 'signup';
    const lang = (req.body && req.body.lang) === 'fr' ? 'fr' : 'ar';
    const isResend = !!(req.body && req.body.resend);

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: lang === 'fr' ? 'Adresse e-mail invalide.' : 'البريد الإلكتروني غير صالح.' });
    }

    const users = router.db.get('users').value() || [];
    const existing = users.find(u => normEmail(u.email || u.login) === email);

    if (purpose === 'signup' && existing) {
      return res.status(409).json({ error: lang === 'fr' ? 'Cet e-mail est déjà utilisé.' : 'هذا البريد الإلكتروني مسجّل من قبل.' });
    }
    if (purpose === 'reset' && !existing) {
      return res.status(404).json({ error: lang === 'fr' ? 'Aucun compte trouvé avec cet e-mail.' : 'ما فماش حساب مسجّل بهذا البريد الإلكتروني.' });
    }

    const key = `${purpose}:${email}`;
    const prev = otpStore.get(key);
    const now = Date.now();

    if (prev && (now - prev.createdAt) < OTP_TTL_MS && isResend) {
      if (prev.resends >= MAX_RESENDS) {
        return res.status(429).json({
          error: lang === 'fr'
            ? 'Limite atteinte : vous avez déjà renvoyé le code 3 fois. Réessayez plus tard.'
            : 'وصلت للحد الأقصى لإعادة الإرسال (3 مرات). عاود حاول بعد شوية.'
        });
      }
      if ((now - prev.lastSentAt) < COOLDOWN_MS) {
        const wait = Math.ceil((COOLDOWN_MS - (now - prev.lastSentAt)) / 1000);
        return res.status(429).json({
          error: lang === 'fr'
            ? `Veuillez patienter ${wait}s avant de renvoyer le code.`
            : `استنّى ${wait} ثانية قبل ما تعاود تبعث الكود.`
        });
      }
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const resends = (prev && (now - prev.createdAt) < OTP_TTL_MS && isResend) ? prev.resends + 1 : 0;

    otpStore.set(key, {
      code,
      resends,
      attempts: 0,
      createdAt: (prev && (now - prev.createdAt) < OTP_TTL_MS && isResend) ? prev.createdAt : now,
      lastSentAt: now,
      expiresAt: now + OTP_TTL_MS
    });

    const sent = await sendEmail(email, code, purpose, lang);
    res.json({
      ok: true,
      resendsUsed: resends,
      resendsLeft: MAX_RESENDS - resends,
      cooldownSec: Math.round(COOLDOWN_MS / 1000),
      delivery: sent.delivery,
      ...(sent.devCode ? { devCode: sent.devCode } : {})
    });
  } catch (err) {
    console.error('send-otp error:', err);
    res.status(err.statusCode || 500).json({ error: err.message || 'Erreur lors de l\'envoi du code.' });
  }
});

server.post('/api/auth/verify-otp', (req, res) => {
  const email = normEmail(req.body && req.body.email);
  const code = String((req.body && req.body.code) || '').trim();
  const purpose = (req.body && req.body.purpose) === 'reset' ? 'reset' : 'signup';
  const lang = (req.body && req.body.lang) === 'fr' ? 'fr' : 'ar';

  const key = `${purpose}:${email}`;
  const entry = otpStore.get(key);
  if (!entry || Date.now() > entry.expiresAt) {
    return res.status(400).json({ error: lang === 'fr' ? 'Code expiré ou introuvable. Demandez un nouveau code.' : 'الكود انتهت صلاحيته أو غير موجود. اطلب كود جديد.' });
  }
  if (entry.attempts >= 5) {
    return res.status(429).json({ error: lang === 'fr' ? 'Trop de tentatives incorrectes. Demandez un nouveau code.' : 'برشا محاولات غالطة. اطلب كود جديد.' });
  }
  if (entry.code !== code) {
    entry.attempts += 1;
    return res.status(400).json({ error: lang === 'fr' ? 'Code de vérification incorrect.' : 'كود التثبّت غالط.' });
  }

  otpStore.delete(key);
  res.json({ ok: true, verified: true });
});

server.post('/api/auth/reset-password', (req, res) => {
  const email = normEmail(req.body && req.body.email);
  const code = String((req.body && req.body.code) || '').trim();
  const newPw = String((req.body && req.body.pw) || '');
  const lang = (req.body && req.body.lang) === 'fr' ? 'fr' : 'ar';

  const key = `reset:${email}`;
  const entry = otpStore.get(key);
  if (!entry || Date.now() > entry.expiresAt) {
    return res.status(400).json({ error: lang === 'fr' ? 'Code expiré ou introuvable.' : 'الكود انتهت صلاحيته أو غير موجود.' });
  }
  if (entry.attempts >= 5) {
    return res.status(429).json({ error: lang === 'fr' ? 'Trop de tentatives incorrectes.' : 'برشا محاولات غالطة.' });
  }
  if (entry.code !== code) {
    entry.attempts += 1;
    return res.status(400).json({ error: lang === 'fr' ? 'Code de vérification incorrect.' : 'كود التثبّت غالط.' });
  }
  if (!newPw) {
    return res.status(400).json({ error: lang === 'fr' ? 'Mot de passe requis.' : 'كلمة السر مطلوبة.' });
  }

  const userChain = router.db.get('users').find(u => normEmail(u.email || u.login) === email);
  const user = userChain.value();
  if (!user) {
    return res.status(404).json({ error: lang === 'fr' ? 'Compte introuvable.' : 'الحساب غير موجود.' });
  }
  userChain.assign({ pw: newPw }).write();
  otpStore.delete(key);
  res.json(userChain.value());
});

server.use(router);

const PORT = Number(process.env.PORT) || 3001;
server.listen(PORT, () => {
  console.log(`Khotwa server listening on http://localhost:${PORT}`);
});
