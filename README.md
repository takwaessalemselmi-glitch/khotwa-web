# Khotwa (خطوة)
Plateforme d'orientation universitaire et d'accompagnement administratif pour les étudiants tunisiens (Bac, Prépa, Licence), disponible en **العربية التونسية (RTL)** et en **Français (LTR)**.

## Structure
```
khotwa-web-main/
├── frontend/   Pages HTML, css/style.css, assets/logo.jpg et js/ (interface utilisateur)
├── backend/    server.js (json-server + OTP), db.json (base JSON) et package.json
├── scripts/    test.js (vérification syntaxe, intégrité db.json et tests E2E)
├── .vscode/    Démarrage automatique de l'API à l'ouverture du dossier
├── start.bat   Double-clic Windows : installe (si besoin), démarre et ouvre le site
└── package.json
```

## Prérequis
- **Node.js** (version 18 ou plus récente recommandée) avec `npm`.

## Lancer le projet (étape par étape)

### Option 1 : Windows (double-clic)
1. Double-cliquer sur `start.bat`.
2. Au premier lancement, `backend/node_modules` est installé automatiquement puis le serveur démarre sur le port `3001`.
3. Le navigateur s'ouvre automatiquement sur `http://localhost:3001/index.html`.

### Option 2 : Terminal (`npm start`)
1. Ouvrir un terminal à la racine du projet.
2. Lancer :
   ```bash
   npm start
   ```
3. Ouvrir [http://localhost:3001/index.html](http://localhost:3001/index.html).

### Envoi des vrais e-mails de vérification (OTP)
Par défaut en local, si aucune clé e-mail n'est configurée, `backend/server.js` affiche le code à 6 chiffres dans la console et dans une bannière de test locale.
Pour envoyer de vrais e-mails sans passer à un autre backend :
1. Créer un fichier `backend/.env` avec une clé API gratuite [Resend](https://resend.com) ou [Brevo](https://www.brevo.com) :
   ```env
   RESEND_API_KEY=re_xxxxxxxxxxxxx
   MAIL_FROM=Khotwa <onboarding@resend.dev>
   ```
   *(ou `BREVO_API_KEY=...` + `MAIL_FROM=...`)*
2. Redémarrer `npm start` : les codes OTP à 6 chiffres seront envoyés directement dans la boîte mail de l'étudiant (avec un maximum de 3 renvois par demande).

### Vérification automatique (`npm test`)
```bash
npm test
```

## Fonctionnalités principales
- **Authentification par E-mail & Mot de passe :**
  - Inscription en **3 étapes** (Compte → Niveau/Dossier → Code de vérification à 6 chiffres envoyé par e-mail, max 3 renvois).
  - Connexion directe par **e-mail + mot de passe** (aucun code demandé lors des connexions suivantes).
  - Mot de passe oublié par code e-mail (max 3 renvois) et hachage SHA-256.
- **Bilingue AR / FR :** Bascule instantanée `RTL` ↔ `LTR`.
- **Orientation (Bac & Prépa) :**
  - Calculateur FG (+7 % géographique hors médecine/prépas) et données **ENIM (Monastir)**, **ENIS (Sfax)**, **ENIT**, **ENSI**, **SUP'COM**, **EPT**, **ENIG** avec filières **MP, PC, PT et BG**.
  - Test d'intérêts **RIASEC (Holland)** à 24 affirmations (échelle de Likert 1–5) + questionnaires approfondis **Bac (20 questions)** et **Prépa (10 questions)**.
- **Tableau de bord pratique (`dashboard.html`) :** Onglet **Ma progression** séparé de **Paramètres & Profil**, interface épurée avec icônes SVG.
