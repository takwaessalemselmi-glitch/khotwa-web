# Khotwa (خطوة)
Plateforme d'orientation universitaire et d'accompagnement administratif pour les étudiants tunisiens (Bac, Prépa, Licence), disponible en **العربية التونسية (RTL)** et en **Français (LTR)**.

## Structure
```
khotwa-web-main/
├── frontend/   Pages HTML, css/style.css, assets/logo.jpg et js/ (interface utilisateur)
├── backend/    db.json (base JSON) et package.json (json-server)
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
   *(Si le port `3001` est déjà utilisé par une instance en cours, `start.bat` ouvre directement le site sans relancer un second serveur.)*

### Option 2 : Terminal (`npm start`)
1. Ouvrir un terminal à la racine du projet (là où se trouve `package.json`).
2. Lancer :
   ```bash
   npm start
   ```
3. Ouvrir [http://localhost:3001/index.html](http://localhost:3001/index.html) dans votre navigateur.

### Vérification automatique (`npm test`)
```bash
npm test
```
Vérifie la syntaxe de tous les scripts JS, l'intégrité référentielle et traductions FR de `backend/db.json`, et exécute les tests navigateur (AR/RTL, FR/LTR, RIASEC, auth SHA-256 + récupération par code, mobile 375px).

## Fonctionnalités principales
- **Bilingue AR / FR :** Bouton de bascule instantanée dans l'en-tête (`RTL` ↔ `LTR`).
- **Orientation (Bac & Prépa) :**
  - Calculateur FG (`sections` & `regions` tunisiens avec bonus géographique +7 % hors médecine/prépas).
  - Test d'intérêts **RIASEC (Holland)** à 24 affirmations (échelle de Likert 1–5) + profil à 6 axes et code à 3 lettres.
  - Questionnaires approfondis **Bac (20 questions)** et **Prépa (10 questions)** avec pondération normalisée et vérification d'éligibilité par section.
  - Explorateur et filtres des formations (`domaine.html`), avec liste de vœux ordonnée (10 choix Bac, 5 Prépa).
- **Tableau de bord pratique (`dashboard.html`) :** Onglet **Ma progression** (indicateurs visuels, choix, résultats, calendrier) séparé de l'onglet **Paramètres & Profil** (dossier scolaire, infos personnelles, changement de mot de passe, session).
- **Comptes & sécurité :** Nom d'utilisateur + mot de passe haché en SHA-256 (Web Crypto) et récupération de compte via le code `KH-XXXX-XXXX`.
- **Papiers & Actualités :** Sources officielles tunisiennes vérifiées (voir aussi `Khotwa_Sources_Officielles_Tunisie.pdf`) et impression propre des checklists (`papiers.html`).
