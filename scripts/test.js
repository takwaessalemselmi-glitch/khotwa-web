const { spawn, execFileSync } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');
const BACKEND = path.join(ROOT, 'backend');
const DB_PATH = path.join(BACKEND, 'db.json');

function assert(cond, msg) {
  if (!cond) throw new Error('Assertion failed: ' + msg);
}

function checkSyntax() {
  const jsDir = path.join(FRONTEND, 'js');
  const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
  for (const f of files) {
    execFileSync(process.execPath, ['--check', path.join(jsDir, f)], { stdio: 'pipe' });
  }
  execFileSync(process.execPath, ['--check', path.join(BACKEND, 'server.js')], { stdio: 'pipe' });
  console.log(`PASS [syntax] ${files.length} frontend JS files + backend/server.js checked`);
}

function checkDbIntegrity() {
  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const secMap = new Map(db.sections.map(s => [s.id, s]));
  const regIds = new Set(db.regions.map(r => r.id));
  const bacDoms = new Set(db.domaines.filter(d => d.level === 'bac').map(d => d.code));
  const prepaDoms = new Set(db.domaines.filter(d => d.level === 'prepa').map(d => d.code));
  const riaDims = new Set(db.riasecTypes.map(r => r.id));

  assert(db.riasecTypes.length === 6, 'Expected 6 riasecTypes');
  assert(db.formations.length >= 29, 'Expected formations including bac-art');
  assert(db.prepaSpecs.length === 24, 'Expected 24 prepaSpecs including ENIM and ENIS');
  assert(db.prepaSpecs.some(p => p.id === 'enis-genie-biologique' && p.by.BG && p.by.BG.places === 40), 'Expected ENIS Génie Biologique BG 40 places');
  assert(db.prepaSpecs.some(p => p.id === 'enim-genie-textile' && p.by.PC && p.by.PC.places === 60), 'Expected ENIM Génie Textile PC 60 places');

  for (const u of db.users) {
    assert(typeof u.email === 'string' && u.email.includes('@'), `User ${u.id} missing email`);
  }

  for (const f of db.formations) {
    assert(bacDoms.has(f.domain), `Formation ${f.id} invalid domain ${f.domain}`);
    assert(regIds.has(f.gov), `Formation ${f.id} invalid gov ${f.gov}`);
    for (const [sid, val] of Object.entries(f.by)) {
      const sec = secMap.get(sid);
      assert(sec, `Formation ${f.id} unknown section ${sid}`);
      assert(typeof val.score === 'number' && val.score > 0, `Formation ${f.id} bad score`);
      for (const subj of Object.keys(val.ex || {})) {
        assert(sec.subjects.includes(subj), `Formation ${f.id} subject ${subj} missing in ${sid}`);
      }
    }
  }

  for (const sp of db.prepaSpecs) {
    for (const d of sp.domains) assert(prepaDoms.has(d), `PrepaSpec ${sp.id} invalid domain ${d}`);
    for (const [k, v] of Object.entries(sp.by)) {
      assert(['MP', 'PC', 'PT', 'BG'].includes(k), `PrepaSpec ${sp.id} invalid filière ${k}`);
      assert(typeof v.last === 'number' && v.last > 0, `PrepaSpec ${sp.id} ${k} bad last rank`);
    }
  }

  const qRia = db.quizzes.find(q => q.id === 'riasec');
  assert(qRia && qRia.questions.length === 24, 'RIASEC quiz should have 24 statements');
  for (const q of qRia.questions) {
    const dim = q[0].split('|')[1];
    assert(riaDims.has(dim), `Invalid RIASEC dimension ${dim}`);
  }

  for (const qid of ['bac', 'prepa']) {
    const q = db.quizzes.find(x => x.id === qid);
    assert(q && q.questions.length > 0 && q.domains, `Missing quiz ${qid}`);
    const doms = new Set(Object.keys(q.domains));
    for (const qu of q.questions) {
      for (const opt of qu.slice(1)) {
        const [, tags] = opt.split('|');
        assert(tags, `Missing tags in quiz ${qid}: ${opt}`);
        for (const tok of tags.split('+')) {
          const [code, w] = tok.split(':');
          assert(doms.has(code), `Unknown domain ${code} in quiz ${qid}`);
          assert(!w || Number(w) > 0, `Invalid weight in quiz ${qid}: ${tok}`);
        }
      }
    }
  }

  for (const t of db.tips) {
    assert(Array.isArray(t.levels) && t.levels.length > 0, `Tip ${t.id} missing levels`);
  }
  for (const c of db.checklists) {
    assert(typeof c.src === 'string' && c.src.startsWith('https://') && !c.src.includes('lien-officiel-a-ajouter'), `Bad checklist src ${c.id}`);
  }
  for (const n of db.news) {
    assert(typeof n.src === 'string' && n.src.startsWith('https://') && !n.src.includes('lien-officiel-a-ajouter'), `Bad news src ${n.id}`);
  }

  const vm = require('vm');
  const ctx = {
    window: {},
    localStorage: { getItem: () => 'fr' },
    document: { documentElement: {} },
    location: { reload() {} }
  };
  vm.createContext(ctx);
  const fr = vm.runInContext(fs.readFileSync(path.join(FRONTEND, 'js', 'i18n.js'), 'utf8') + '\n;I18N_FR;', ctx);
  for (const f of db.formations) assert(fr.formations[f.id], `Missing FR translation for formation ${f.id}`);
  for (const s of db.prepaSpecs) assert(fr.prepaSpecs[s.id], `Missing FR translation for prepaSpec ${s.id}`);
  for (const d of db.domaines) assert(fr.domaines[d.id], `Missing FR translation for domaine ${d.id}`);
  for (const c of db.checklists) assert(fr.checklists[c.id], `Missing FR translation for checklist ${c.id}`);
  for (const n of db.news) assert(fr.news[n.id], `Missing FR translation for news ${n.id}`);
  for (const t of db.tips) assert(fr.tips[t.id], `Missing FR translation for tip ${t.id}`);
  for (const r of db.riasecTypes) assert(fr.riasec[r.id], `Missing FR translation for riasec ${r.id}`);

  console.log('PASS [db & i18n] All referential & translation checks passed');
}

function waitHttp(url, tries = 40) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const tick = () => {
      n++;
      const req = http.get(url, res => { res.resume(); resolve(); });
      req.on('error', () => {
        if (n >= tries) reject(new Error('Timeout waiting for ' + url));
        else setTimeout(tick, 250);
      });
    };
    tick();
  });
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error('Bad JSON from ' + url + ': ' + e.message)); }
      });
    }).on('error', reject);
  });
}

async function checkBrowser() {
  const edgePaths = [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'
  ];
  const browserBin = edgePaths.find(p => fs.existsSync(p));
  if (!browserBin) {
    console.log('SKIP [browser] No Edge/Chrome binary found for E2E check');
    return;
  }

  const dbBackup = fs.readFileSync(DB_PATH, 'utf8');
  const TEST_PORT = 3099;
  const BASE_URL = `http://localhost:${TEST_PORT}`;
  const srv = spawn(process.execPath, [path.join(BACKEND, 'server.js')], {
    cwd: BACKEND,
    env: { ...process.env, PORT: String(TEST_PORT), OTP_DEV_MODE: 'true' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'khotwa-test-'));
  let browser;
  try {
    await waitHttp(`${BASE_URL}/news`);
    browser = spawn(browserBin, [
      '--headless=new', '--disable-gpu', '--remote-debugging-port=9232',
      `--user-data-dir=${userDataDir}`, 'about:blank'
    ], { stdio: 'pipe' });

    await waitHttp('http://127.0.0.1:9232/json/version');
    const targets = await getJson('http://127.0.0.1:9232/json/list');
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

    let mid = 1;
    const pending = new Map();
    const logs = [];
    const errors = [];
    const failedReqs = [];

    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        logs.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        errors.push(JSON.stringify(msg.params.exceptionDetails));
      } else if (msg.method === 'Network.responseReceived') {
        const r = msg.params.response;
        if (r.status >= 400 && r.url.startsWith(BASE_URL)) failedReqs.push(`${r.status} ${r.url}`);
      }
    };

    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = mid++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await cdp('Page.enable');
    await cdp('Runtime.enable');
    await cdp('Network.enable');

    async function visit(urlPath, label, expectedDir) {
      logs.length = 0; errors.length = 0; failedReqs.length = 0;
      await cdp('Page.navigate', { url: BASE_URL + '/' + urlPath });
      await new Promise(r => setTimeout(r, 850));
      const res = await cdp('Runtime.evaluate', {
        expression: `(() => {
          const imgs = [...document.querySelectorAll('img')];
          const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
          return {
            dir: document.documentElement.dir,
            hasApiFail: !!document.querySelector('.api-fail'),
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            brokenImgs
          };
        })()`,
        returnByValue: true
      });
      const v = res.result.value;
      assert(v.dir === expectedDir, `[${label}] dir=${v.dir} !== ${expectedDir}`);
      assert(!v.brokenImgs.length, `[${label}] broken images ${JSON.stringify(v.brokenImgs)}`);
      assert(!v.overflow, `[${label}] horizontal overflow detected`);
      assert(!errors.length && !logs.length && !failedReqs.length && !v.hasApiFail,
        `[${label}] errors=${JSON.stringify({ errors, logs, failedReqs, apiFail: v.hasApiFail })}`);
      console.log(`PASS [browser] ${label}`);
    }

    const pages = [
      'index.html', 'inscription.html', 'dashboard.html', 'domaine.html?l=bac',
      'domaine.html?l=prepa', 'domaine.html?d=bio&l=prepa',
      'niveau.html?l=bac', 'actualites.html', 'astuces.html', 'papiers.html'
    ];

    // Guest AR
    await cdp('Page.navigate', { url: `${BASE_URL}/index.html` });
    await new Promise(r => setTimeout(r, 400));
    await cdp('Runtime.evaluate', { expression: `localStorage.clear(); localStorage.setItem('khotwa_lang', 'ar');` });
    for (const p of pages) await visit(p, 'ar-guest:' + p, 'rtl');

    // Interactive Email + OTP Signup + Email Login + Forgot Password OTP flow
    await cdp('Page.navigate', { url: `${BASE_URL}/inscription.html` });
    await new Promise(r => setTimeout(r, 750));
    const authFlow = await cdp('Runtime.evaluate', {
      expression: `(async () => {
        try {
          const email = 'etudiant.test99@khotwa.tn';
          const otp1 = await Auth.sendOtp(email, 'signup', false);
          const ver = await Auth.verifyOtp(email, otp1.devCode, 'signup');
          await Auth.signup({ nom: 'Test', prenom: 'Etudiant', age: 20, level: 'prepa', email, pw: 'secret123', profile: { prepa: 'BG', rank: 120 } });
          Auth.logout();
          await Auth.login(email, 'secret123');
          const logged1 = Auth.me && Auth.me.email === email;
          Auth.logout();
          const otpR = await Auth.sendOtp(email, 'reset', false);
          await Auth.resetPasswordWithOtp(email, otpR.devCode, 'newpass456');
          Auth.logout();
          await Auth.login(email, 'newpass456');
          const logged2 = Auth.me && Auth.me.email === email;
          await Auth.remove();
          return { devCode: otp1.devCode, verified: ver.verified, resendsLeft: otp1.resendsLeft, logged1, logged2 };
        } catch (e) {
          return { err: e.message || String(e) };
        }
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    const af = authFlow.result.value;
    assert(af.verified && af.resendsLeft === 3 && af.logged1 && af.logged2, 'Email OTP auth flow failed: ' + JSON.stringify(af));
    console.log('PASS [auth] Email OTP signup + email login (no OTP) + reset OTP verified');

    // User2 FR + Mobile 375px
    const user2 = await getJson(`${BASE_URL}/users/2`);
    await cdp('Runtime.evaluate', {
      expression: `localStorage.setItem('khotwa_user', ${JSON.stringify(JSON.stringify(user2))}); localStorage.setItem('khotwa_lang', 'fr');`
    });
    for (const p of pages) await visit(p, 'fr-user2:' + p, 'ltr');

    await cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    for (const p of ['index.html', 'dashboard.html', 'domaine.html?l=prepa', 'papiers.html', 'inscription.html']) {
      await visit(p, 'fr-mobile375:' + p, 'ltr');
    }

    ws.close();
  } finally {
    if (browser) browser.kill();
    srv.kill();
    fs.writeFileSync(DB_PATH, dbBackup, 'utf8');
    setTimeout(() => { try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {} }, 500);
  }
}

(async () => {
  checkSyntax();
  checkDbIntegrity();
  await checkBrowser();
  console.log('ALL TESTS PASSED!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
