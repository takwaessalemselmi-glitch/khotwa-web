(()=>{
  const saved=localStorage.getItem("khotwa_lang");
  window.LANG=saved==="fr"?"fr":"ar";
  document.documentElement.lang=window.LANG;
  document.documentElement.dir=window.LANG==="fr"?"ltr":"rtl";
})();
const isFr=()=>window.LANG==="fr";
const tr=(ar,fr)=>isFr()?fr:ar;
function setLang(l){
  const next=l==="fr"?"fr":"ar";
  if(next===window.LANG)return;
  localStorage.setItem("khotwa_lang",next);
  location.reload();
}

const I18N_FR={
  pageTitles:{
    "index.html":{doc:"Khotwa | Plateforme d'orientation universitaire",title:"Accueil",sub:"Bienvenue dans ton espace universitaire organisé"},
    "niveau.html":{doc:"Niveau | Khotwa",title:"Niveau",sub:"Choisis ton parcours pour accéder au guide adapté"},
    "domaine.html":{doc:"Détails du domaine | Khotwa",title:"Détails du domaine",sub:"Programme, débouchés et tes chances d'admission"},
    "papiers.html":{doc:"Papiers & Démarches | Khotwa",title:"Papiers",sub:"Prépare tes dossiers étape par étape (sauvegarde automatique)"},
    "actualites.html":{doc:"Actualités & Concours | Khotwa",title:"Actualités",sub:"Bourses, concours et opportunités en Tunisie"},
    "astuces.html":{doc:"Conseils | Khotwa",title:"Conseils",sub:"Guides pratiques pour mieux gérer ta vie étudiante et ton budget"},
    "dashboard.html":{doc:"Mon Espace | Khotwa",title:"Mon Espace",sub:"Suivi de ta progression, tes choix et paramètres"},
    "inscription.html":{doc:"Connexion & Inscription | Khotwa"}
  },
  sections:{
    "lettres":"Lettres",
    "mathematiques":"Mathématiques",
    "sciences-experimentales":"Sciences expérimentales",
    "economie-gestion":"Économie et Gestion",
    "sciences-techniques":"Sciences techniques",
    "sciences-informatique":"Sciences de l'informatique",
    "sport":"Sport"
  },
  regions:{
    "tunis":"Tunis","ariana":"Ariana","ben-arous":"Ben Arous","manouba":"La Manouba",
    "nabeul":"Nabeul","zaghouan":"Zaghouan","bizerte":"Bizerte","beja":"Béja",
    "jendouba":"Jendouba","kef":"Le Kef","siliana":"Siliana","sousse":"Sousse",
    "monastir":"Monastir","mahdia":"Mahdia","sfax":"Sfax","kairouan":"Kairouan",
    "kasserine":"Kasserine","sidi-bouzid":"Sidi Bouzid","gabes":"Gabès",
    "medenine":"Médenine","tataouine":"Tataouine","kebili":"Kébili",
    "tozeur":"Tozeur","gafsa":"Gafsa"
  },
  subjects:{
    MG:"Moyenne Générale",AR:"Arabe",PH:"Philosophie",HG:"Histoire-Géo",
    F:"Français",Ang:"Anglais",M:"Mathématiques",SP:"Sciences Physiques",
    SVT:"SVT",Ec:"Économie",Ge:"Gestion",TE:"Technologie",
    ALGO:"Algorithmique",STI:"STI",SB:"Sciences Biologiques",
    SPS:"Spécialité Sportive",EP:"Éducation Physique"
  },
  prep:{
    MP:"Maths-Physique (MP)",
    PC:"Physique-Chimie (PC)",
    PT:"Physique-Technologie (PT)",
    BG:"Biologie-Géologie (BG)"
  },
  levels:{bac:"Bac",prepa:"Prépa",licence:"Licence"},
  cats:{
    etranger:{t:"Études à l'étranger",d:"Bourses internationales et opportunités de mobilité."},
    ingenieur:{t:"Licence → Ingénieur",d:"Concours spécifiques et passerelles vers les écoles d'ingénieurs."},
    securite:{t:"Concours de sécurité",d:"Police, Garde Nationale, Douane et recrutements publics."}
  },
  status:{
    sure:"Assuré",prob:"Très probable",unsure:"Incertain",
    hard:"Difficile",na:"Filière non éligible",miss:"Données manquantes"
  },
  riasec:{
    R:{name:"Réaliste / Pratique",summary:"Tu préfères le terrain, la technique concrète, les machines, la construction et les résultats tangibles.",jobs:"Ingénieur civil, ingénieur mécanique, technicien supérieur ISET, pilote, ingénieur agronome"},
    I:{name:"Investigateur / Analytique",summary:"Curieux et logique, tu aimes comprendre les mécanismes scientifiques, analyser des données et résoudre des problèmes complexes.",jobs:"Ingénieur logiciel & IA, médecin, chercheur, data scientist, pharmacien"},
    A:{name:"Artistique / Créatif",summary:"Tu t'exprimes par la création, le design, les langues ou l'image et tu préfères la liberté d'expression à la routine.",jobs:"Architecte, designer produit/espace, journaliste, traducteur, créateur numérique"},
    S:{name:"Social / Altruiste",summary:"Tu t'épanouis en aidant, soignant, enseignant ou conseillant les autres dans des métiers à fort impact humain.",jobs:"Médecin, psychologue, enseignant, infirmier, conseiller d'orientation, chercheur social"},
    E:{name:"Entreprenant / Leader",summary:"Tu aimes prendre des initiatives, convaincre, gérer des projets, négocier et piloter des équipes.",jobs:"Entrepreneur, directeur financier, juriste d'affaires, responsable marketing, ingénieur industriel"},
    C:{name:"Conventionnel / Organisé",summary:"Précis et méthodique, tu apprécies les chiffres fiables, les règles claires, la planification et les systèmes structurés.",jobs:"Comptable, contrôleur de gestion, banquier, administrateur, magistrat, analyste risques"}
  },
  mbti:{
    INTJ:{name:"L'Architecte (Stratège)",jobs:"Ingénieur logiciel, chercheur, architecte systèmes"},
    INTP:{name:"Le Penseur (Logicien)",jobs:"Data scientist, chercheur, développeur"},
    ENTJ:{name:"Le Commandant",jobs:"Manager, juriste d'affaires, entrepreneur"},
    ENTP:{name:"L'Innovateur",jobs:"Entrepreneur, consultant, chef de produit"},
    INFJ:{name:"L'Avocat (Conseiller)",jobs:"Psychologue, enseignant, conseiller social"},
    INFP:{name:"Le Médiateur",jobs:"Écrivain, designer, psychologue"},
    ENFJ:{name:"Le Protagoniste",jobs:"Enseignant, ressources humaines, coach"},
    ENFP:{name:"L'Inspirateur",jobs:"Communication, marketing, journalisme"},
    ISTJ:{name:"Le Logisticien",jobs:"Comptable, ingénieur civil, juriste"},
    ISFJ:{name:"Le Défenseur",jobs:"Infirmier, pharmacien, enseignant"},
    ESTJ:{name:"Le Directeur",jobs:"Gestionnaire, administrateur, officier"},
    ESFJ:{name:"Le Consul",jobs:"Médecin, infirmier, ressources humaines"},
    ISTP:{name:"Le Virtuose",jobs:"Ingénieur mécanique, technicien, pilote"},
    ISFP:{name:"L'Aventurier (Artiste)",jobs:"Designer, architecte d'intérieur, vétérinaire"},
    ESTP:{name:"L'Entrepreneur (Actif)",jobs:"Commerçant, entrepreneur, forces de sécurité"},
    ESFP:{name:"L'Amuseur (Animateur)",jobs:"Animation, événementiel, tourisme"}
  },
  domaines:{
    "bac-inf":{nom:"Informatique & Numérique",desc:"Programmation, bases de données, réseaux et IA. Licence de 3 ans, puis master ou école d'ingénieurs.",metiers:"Développeur, analyste données, ingénieur réseaux, cybersécurité"},
    "bac-ing":{nom:"Ingénierie (Civile, Mécanique, Électrique)",desc:"Deux voies : 2 ans de prépa (MP / PC / PT) + concours national, ou licence appliquée ISET (technicien supérieur).",metiers:"Ingénieur d'études, maintenance, production, électricité, BTP"},
    "bac-san":{nom:"Médecine & Santé",desc:"Études longues (7 ans pour la médecine générale) avec forte sélectivité sur le score d'orientation.",metiers:"Médecin, chirurgien, chercheur en santé"},
    "bac-sci":{nom:"Sciences Fondamentales",desc:"Mathématiques, physique, chimie et sciences de la vie. Licence ouvrant sur le master, la recherche et l'enseignement.",metiers:"Chercheur, professeur, analyste, ingénieur sur concours"},
    "bac-ges":{nom:"Gestion & Économie",desc:"Comptabilité, finance, marketing et management avec spécialisation progressive après le tronc commun.",metiers:"Comptable, contrôleur de gestion, financier, RH"},
    "bac-dro":{nom:"Droit & Sciences Politiques",desc:"Droit public et droit privé avec spécialisations possibles (fiscalité, affaires, immobilier…).",metiers:"Avocat, juriste, administrateur, magistrat (sur concours)"},
    "bac-let":{nom:"Lettres, Langues & Communication",desc:"Arabe, anglais, français, traduction, enseignement, communication et journalisme.",metiers:"Enseignant, traducteur, journaliste, chargé de communication"},
    "bac-art":{nom:"Architecture, Arts & Design",desc:"Architecture (ENAU, 6 ans) et licences de design à l'ESSTED (design d'espace, design produit) ; certaines filières demandent un test d'aptitude.",metiers:"Architecte, designer d'espace, designer produit, artiste"},
    "bac-ens":{nom:"Éducation & Sciences Sociales",desc:"Psychologie, sociologie et sciences de l'éducation.",metiers:"Psychologue, chercheur social, enseignant"},
    "prepa-inf":{nom:"Génie Informatique & Data",desc:"SUP'COM, ENSI et EPT : développement, télécoms, cybersécurité et science des données.",metiers:"Ingénieur logiciel, IA, data, cybersécurité"},
    "prepa-civ":{nom:"Génie Civil",desc:"ENIT (Génie Civil, Hydraulique et Environnement) : ponts, barrages, infrastructures et réseaux.",metiers:"Ingénieur civil, chef de chantier, bureau d'études"},
    "prepa-ele":{nom:"Génie Électrique & Télécoms",desc:"ENIT, SUP'COM et EPT : énergie, automatique, électronique et réseaux.",metiers:"Ingénieur télécoms, électricité, énergies renouvelables"},
    "prepa-mec":{nom:"Génie Mécanique",desc:"ENIT (Mécanique) : conception, fabrication et maintenance des systèmes mécaniques.",metiers:"Ingénieur mécanique, production, maintenance industrielle"},
    "prepa-ind":{nom:"Génie Industriel",desc:"ENIT (Industriel, Modélisation, Techniques avancées) et EPT : organisation de production, qualité et logistique.",metiers:"Ingénieur industriel, logistique, qualité"},
    "prepa-bio":{nom:"Génie Chimique & Biologique",desc:"ENIG (Génie Chimique-Procédés pour PC) et ENIS (Génie Biologique & Géo-ressources pour BG ; Matériaux pour MP/PC/PT).",metiers:"Ingénieur chimiste, biotechnologie, qualité, environnement"}
  },
  formations:{
    "10301":{nom:"Licence en Sciences de Gestion"},
    "10306":{nom:"Licence en Sciences de Gestion"},
    "10308":{nom:"Licence en Comptabilité"},
    "10309":{nom:"Licence en Informatique de Gestion"},
    "10801":{nom:"Médecine"},
    "40801":{nom:"Médecine"},
    "10201":{nom:"Droit Public"},
    "10202":{nom:"Droit Privé"},
    "10203":{nom:"Architecture"},
    "11207":{nom:"Licence en Design d'espace"},
    "11208":{nom:"Licence en Design produit"},
    "10601":{nom:"Cycle Préparatoire Maths-Physique (MP)"},
    "10602":{nom:"Cycle Préparatoire Maths-Physique (MP)"},
    "10611":{nom:"Cycle Préparatoire Physique-Chimie (PC)"},
    "10612":{nom:"Cycle Préparatoire Physique-Chimie (PC)"},
    "10621":{nom:"Cycle Préparatoire Physique-Technologie (PT)"},
    "10622":{nom:"Cycle Préparatoire Physique-Technologie (PT)"},
    "10501":{nom:"Licence en Mathématiques"},
    "10502":{nom:"Licence en Physique"},
    "10514":{nom:"Licence en Sciences de l'Informatique"},
    "10517":{nom:"Licence en Ingénierie des Systèmes Informatiques"},
    "10701":{nom:"Technologies de l'Informatique"},
    "10702":{nom:"Technologies de l'Informatique"},
    "10722":{nom:"Génie Électrique"},
    "10744":{nom:"Génie Mécanique"},
    "10101":{nom:"Licence en Langue et Littérature Arabes"},
    "10102":{nom:"Licence en Langue Anglaise"},
    "10124":{nom:"Licence en Psychologie"},
    "10125":{nom:"Licence en Sociologie"}
  },
  prepaSpecs:{
    "ept":{specialty:"Cycle polytechnique multidisciplinaire",loc:"École Polytechnique de Tunisie (La Marsa)"},
    "supcom":{specialty:"Télécommunications & TIC",loc:"École Supérieure des Communications de Tunis (Ariana)"},
    "ensi":{specialty:"Sciences de l'Informatique",loc:"École Nationale des Sciences de l'Informatique (Manouba)"},
    "enit-techniques-avancees":{specialty:"Techniques Avancées",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-modelisation-pour-l-indu":{specialty:"Modélisation pour l'Industrie et les Services",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-informatique":{specialty:"Informatique",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-telecommunications":{specialty:"Télécommunications",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-genie-industriel":{specialty:"Génie Industriel",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-genie-electrique":{specialty:"Génie Électrique",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-genie-mecanique":{specialty:"Génie Mécanique",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-genie-hydraulique-et-env":{specialty:"Génie Hydraulique et Environnement",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enit-genie-civil":{specialty:"Génie Civil",loc:"École Nationale d'Ingénieurs de Tunis"},
    "enig-genie-chimique":{specialty:"Génie Chimique - Procédés",loc:"École Nationale d'Ingénieurs de Gabès"},
    "enim-genie-textile":{specialty:"Génie Textile",loc:"École Nationale d'Ingénieurs de Monastir"},
    "enim-genie-energetique":{specialty:"Génie Énergétique",loc:"École Nationale d'Ingénieurs de Monastir"},
    "enim-genie-electrique":{specialty:"Génie Électrique",loc:"École Nationale d'Ingénieurs de Monastir"},
    "enim-genie-mecanique":{specialty:"Génie Mécanique",loc:"École Nationale d'Ingénieurs de Monastir"},
    "enis-genie-informatique":{specialty:"Génie Informatique",loc:"École Nationale d'Ingénieurs de Sfax"},
    "enis-genie-electrique":{specialty:"Génie Électrique",loc:"École Nationale d'Ingénieurs de Sfax"},
    "enis-genie-electromecanique":{specialty:"Génie Électromécanique",loc:"École Nationale d'Ingénieurs de Sfax"},
    "enis-genie-biologique":{specialty:"Génie Biologique",loc:"École Nationale d'Ingénieurs de Sfax"},
    "enis-genie-materiaux":{specialty:"Génie des Matériaux et Management Industriel",loc:"École Nationale d'Ingénieurs de Sfax"},
    "enis-genie-civil":{specialty:"Génie Civil",loc:"École Nationale d'Ingénieurs de Sfax"},
    "enis-geo-ressources-env":{specialty:"Géo-ressources et Environnement",loc:"École Nationale d'Ingénieurs de Sfax"}
  },
  checklists:{
    1:{
      title:"Changement de CIN : Élève → Étudiant",
      heading:"Changement de CIN : Élève → Étudiant",
      subtitle:"Mettre à jour ta situation professionnelle à l'entrée à l'université.",
      intro:"En entrant à l'université, tu dois actualiser ton statut professionnel sur ta Carte d'Identité Nationale.",
      steps:[
        "Imprimé administratif rempli et signé (disponible au poste).",
        "Ancienne Carte d'Identité Nationale (originale).",
        "Certificat d'inscription universitaire ou attestation de présence.",
        "3 photos d'identité récentes (3×4 cm) sur fond blanc ou clair.",
        "Quittance de paiement du timbre fiscal (recette des finances)."
      ],
      infos:[
        {label:"Où déposer ?",text:"Poste de Police ou Garde Nationale territorialement compétent."},
        {label:"Coût & Délai",text:"3 DT de timbre fiscal. Délai moyen d'obtention : ~15 jours."}
      ],
      srcLabel:"Ministère de l'Intérieur — Procédures CIN"
    },
    2:{
      title:"Faire un Passeport en tant qu'étudiant",
      heading:"Passeport pour étudiant",
      subtitle:"Dossier officiel de passeport ordinaire au tarif étudiant réduit.",
      intro:"Tu veux voyager, faire un stage ou partir en échange universitaire ? Voici le dossier officiel.",
      steps:[
        "Formulaire de demande de passeport lisible à la machine rempli et signé.",
        "Copie de la CIN accompagnée de l'original.",
        "4 photos d'identité récentes sur fond blanc (3,5 × 4,5 cm).",
        "Certificat d'inscription universitaire ou attestation de présence de l'année en cours.",
        "Quittance du timbre fiscal réduit étudiant (recette des finances ou e-timbre).",
        "Ancien passeport en cas de renouvellement."
      ],
      infos:[
        {label:"Où déposer ?",text:"Poste de Police ou Garde Nationale de ton lieu de résidence."},
        {label:"Coût",text:"25 DT (tarif réduit officiel pour élèves et étudiants)."}
      ],
      srcLabel:"Ministère de l'Intérieur — Passeport étudiant"
    },
    3:{
      title:"Carte Technologique Internationale (CTI)",
      heading:"Carte Technologique Internationale (CTI)",
      subtitle:"Obtenir la carte prépayée en devises via La Poste (1 000 DT/an)",
      intro:"Carte prépayée en devises pour payer logiciels, hébergement, formations et abonnements internationaux en ligne.",
      steps:[
        "Copie de la CIN avec présentation de l'original.",
        "Copie certifiée conforme du baccalauréat (ou diplôme supérieur).",
        "Compte Courant Postal (CCP) actif à ton nom auprès de La Poste.",
        "Engagement sur l'honneur signé (formulaire fourni au bureau de poste)."
      ],
      infos:[
        {label:"Où aller ?",text:"Bureau de Poste Tunisienne (ou agence bancaire)."},
        {label:"Plafond annuel",text:"1 000 DT / an pour les particuliers (non reportable)."}
      ],
      srcLabel:"La Poste Tunisienne — Carte Technologique (CTI)"
    },
    4:{
      title:"Dossier de Bourse Universitaire",
      heading:"Dossier de Bourse Universitaire",
      subtitle:"Inscription en ligne et pièces justificatives pour la bourse ou prêt.",
      intro:"La demande se fait d'abord en ligne sur le site de l'Office des Œuvres Universitaires de ta région (Nord, Centre ou Sud).",
      steps:[
        "Formulaire de candidature en ligne imprimé (portail OOUN / OOUC / OOUS).",
        "Copie de la CIN de l'étudiant.",
        "Attestation d'inscription universitaire originale dans un établissement public.",
        "Déclarations annuelles de revenus du père et de la mère (carnet bleu / recette des finances).",
        "Justificatifs professionnels des parents (travail, pension ou non-affiliation CNSS / CNRPS).",
        "Extraits de naissance des frères/sœurs et justificatifs familiaux le cas échéant."
      ],
      infos:[
        {label:"Où déposer ?",text:"En ligne selon ta région : Nord (ooun.rnu.tn) · Centre (oouc.rnu.tn) · Sud (oous.rnu.tn)."},
        {label:"Important",text:"Respecter impérativement les délais fixés à chaque rentrée."}
      ],
      srcLabel:"OOUN — Bourses & Œuvres Universitaires"
    },
    5:{
      title:"Foyer Universitaire (OOUS / OOUN / OOUC)",
      heading:"Hébergement & Foyer Universitaire",
      subtitle:"Demande de logement en foyer public et dossier d'affectation.",
      intro:"Attribué aux étudiants de moins de 26 ans dont le domicile familial est à 30 km ou plus de l'université.",
      steps:[
        "Créer un compte et soumettre la demande en ligne (ooun.rnu.tn / oouc.rnu.tn / oous.rnu.tn).",
        "Imprimer l'avis d'affectation après acceptation.",
        "Déposer le dossier au foyer : CIN, attestation d'inscription, certificat médical, photos, enveloppes timbrées, règlement signé et reçu de paiement."
      ],
      infos:[
        {label:"Tarif",text:"Environ 10 DT par mois dans les foyers publics."},
        {label:"Conditions",text:"Âge < 26 ans (au 1er sept.) et distance ≥ 30 km."}
      ],
      unit:"étapes",
      srcLabel:"OOUS — Hébergement Universitaire"
    },
    6:{
      title:"Carnet Blanc & Aide Sociale (Amen Social)",
      heading:"Carnet Blanc & Aide Sociale",
      subtitle:"Carte de soins gratuits/réduits et aides sociales universitaires.",
      intro:"Le programme Amen Social (Ministère des Affaires Sociales) offre soins et aides à la rentrée et améliore le score pour bourses/foyers.",
      steps:[
        "S'adresser à l'Unité Locale de Promotion Sociale (ULPS) de ton lieu de résidence.",
        "Préparer : attestation d'inscription, relevés de notes, copies CIN et copie de la carte de soins familiale.",
        "Attestation de non-affiliation CNSS / CNRPS si applicable."
      ],
      infos:[
        {label:"Où aller ?",text:"Unité Locale de Promotion Sociale (ULPS) ou service social de l'OOU."},
        {label:"Contact utile",text:"Centre d'appel du Ministère des Affaires Sociales : 1868 (ou 71 150 000)."}
      ],
      unit:"étapes",
      srcLabel:"Ministère des Affaires Sociales — Amen Social"
    }
  },
  news:{
    1:{
      title:"Portail des Bourses et Prêts à l'Étranger (BEST)",
      org:"Ministère de l'Enseignement Supérieur — DGAE",
      summary:"Plateforme officielle pour les bourses nationales, prêts et stages à l'étranger (Master et Doctorat).",
      docs:["Relevés de notes","Attestation d'inscription / diplôme","Copie CIN / Passeport"]
    },
    2:{
      title:"Échanges & Bourses Erasmus+ Tunisie",
      org:"Bureau National Erasmus+ Tunisie",
      summary:"Mobilité académique d'un semestre ou masters conjoints Erasmus Mundus en Europe avec bourse de séjour.",
      docs:["Relevés de notes","Lettre de motivation","Certificat de langue","CV"]
    },
    3:{
      title:"Concours Spécifique d'Entrée aux Cycles d'Ingénieurs",
      org:"Direction Générale des Études Technologiques — MESRS",
      summary:"Concours sur dossier permettant aux titulaires d'une licence d'intégrer la 1ère année du cycle ingénieur.",
      docs:["Diplôme ou attestation de réussite","Relevés de notes universitaires","Copie CIN"]
    },
    4:{
      title:"Portail National des Concours Publics",
      org:"Présidence du Gouvernement",
      summary:"Plateforme unifiée des concours de recrutement dans les ministères et établissements publics (Licence & Ingénieurs).",
      docs:["Fiche de candidature en ligne","Copie du diplôme","Copie CIN"]
    },
    5:{
      title:"Recrutement Garde Nationale (Officiers & Agents)",
      org:"Direction Générale de la Garde Nationale — MI",
      summary:"Portail officiel des concours d'entrée à la Garde Nationale selon le diplôme (Bac ou Licence) avec épreuves physiques et écrites.",
      docs:["Copie CIN","Extrait de naissance récent","Copie conforme du diplôme","Certificat médical"]
    },
    6:{
      title:"Concours de la Sûreté Nationale & Police",
      org:"Ministère de l'Intérieur",
      summary:"Communiqués officiels et inscription en ligne pour les concours de la Police Nationale et dépôt au poste territorial.",
      docs:["Formulaire en ligne","Copie CIN","Copie du diplôme","Photos d'identité"]
    },
    7:{
      title:"Concours de la Douane Tunisienne (Exemple clôturé)",
      org:"Direction Générale des Douanes",
      summary:"Portail des concours externes de la Douane (officiers, sous-lieutenants, sergents) ; date clôturée à titre d'exemple.",
      docs:["Copie CIN","Copie du diplôme","Extrait de naissance"]
    }
  },
  tips:{
    1:{cat:"Budget",title:"Comment ne pas dépenser tout ton budget du mois en 1 semaine ?",body:["Le lundi tu te sens millionnaire, et le vendredi tu comptes tes pièces pour un café ? Bienvenue dans la vie étudiante !","Dès que la bourse ou l'argent de poche arrive, les plans s'enchaînent : cafés, shopping, commandes, sorties du week-end...","Et 5 jours plus tard, il ne reste que 3 DT dans le portefeuille jusqu'à la fin du mois.","## 1. Avant de dépenser, connais ton vrai budget","Calcule d'abord ce qui est obligatoire : transport, repas, loyer. Tout ton budget n'est pas de l'argent libre !","## 2. La règle 50/30/20… version étudiant","Répartis ton argent : 50 % pour l'essentiel, 30 % pour le personnel, 20 % pour les imprévus.","## 3. Méfie-toi des « petits 2 ou 3 dinars »","Un café par-ci, un snack par-là : cumulés sur le mois, ce sont ces petites dépenses qui vident le portefeuille."],srcLabel:"OOUN — Bourses & Aides Universitaires"},
    2:{cat:"Survie",title:"Comment j'ai survécu une semaine entière avec 10 DT ? (Expérience en foyer)",body:["10 dinars, 7 jours, et un étudiant… mission impossible ou défi relevable ?","Imagine te réveiller lundi avec un seul billet de 10 DT jusqu'au prochain virement.","## Lundi : faire l'inventaire","Avant d'acheter quoi que ce soit, regarde ce qu'il y a déjà à la maison ou au foyer (pâtes, couscous, œufs, pain). Règle n°1 : ne rachète pas ce que tu as déjà.","## Mardi : profite du Resto U !","Le repas au restaurant universitaire coûte 200 millimes : c'est le meilleur moyen de manger chaud et équilibré en fin de mois sans ruiner ton budget.","## Mercredi : redécouvrir la valeur du dinar","Avec un budget serré, on réfléchit deux fois avant chaque achat : est-ce indispensable aujourd'hui ?"],srcLabel:"OOUN — Restauration Universitaire en Tunisie"},
    3:{cat:"Bons Plans",title:"Carte étudiant : bien plus qu'une simple carte dans le portefeuille !",body:["On la sort à l'inscription puis on l'oublie dans son portefeuille… pourtant ta carte étudiant te fait économiser énormément !","## 1. Abonnement transport public (TRANSTU / Régional)","Première démarche de l'année : fais ton abonnement métro/bus/train avec ton attestation d'inscription pour économiser plus de 70 % sur tes trajets.","## 2. Réductions culture, librairies & cinéma","Plusieurs librairies, musées, cinémas et espaces culturels tunisiens appliquent un tarif réduit étudiant sur présentation de la carte.","## 3. Outils numériques gratuits avec l'e-mail universitaire","De nombreuses plateformes (GitHub Student Pack, JetBrains, Notion, Canva Education) offrent des licences gratuites avec ton adresse rnu.tn ou ucar.tn."],srcLabel:"GitHub Student Developer Pack — Avantages étudiants"},
    4:{cat:"Prépa",title:"La méthode Pomodoro en Prépa : réviser efficacement sans s'épuiser",body:["En Prépa, le problème n'est pas le manque d'heures mais la perte de concentration après une longue journée de cours et TD.","## Comment l'appliquer concrètement ?","Travaille par blocs de 25 minutes sans aucune distraction (téléphone dans une autre pièce), puis prends 5 minutes pour bouger et boire de l'eau. Après 4 cycles, fais une vraie pause de 20 minutes.","## Retour d'expérience d'étudiants en Tunisie","Beaucoup d'étudiants à l'IPEIT et l'IPEIEM constatent que 3 heures en mode Pomodoro valent largement 7 heures entrecoupées de notifications."],srcLabel:"Guide officiel de la méthode Pomodoro"},
    5:{cat:"Prépa",title:"Expérience Prépa : gérer le stress avant les DS et le Concours National",body:["La pression durant les deux années de prépa est normale, mais mal gérée elle peut gâcher des mois d'efforts le jour de l'épreuve.","## 1. Ne te compare pas en permanence aux autres","Chacun a son rythme. Se comparer aux autres augmente l'anxiété sans améliorer tes notes. Concentre-toi sur ta propre progression de DS en DS.","## 2. Respiration 5-5 avant l'épreuve","Inspire 5 secondes puis expire 5 secondes pendant 3 minutes avant le sujet : cela calme le rythme cardiaque et clarifie l'esprit.","## 3. Travaille les annales en conditions réelles","Au second semestre, fais les anciens sujets du Concours National au chronomètre pour apprendre à sélectionner les questions rentables."],srcLabel:"Portail National des Concours d'Ingénieurs"},
    6:{cat:"Bac",title:"Orientation Bac en Tunisie : comment classer tes 10 vœux intelligemment ?",body:["Beaucoup de bacheliers font la même erreur : ne mettre que des filières hors de portée, ou classer en 1er une filière qu'ils n'aiment pas juste parce que leur score est élevé.","## La règle d'or du classement","1. Vœux 1 à 3 : tes filières coup de cœur. 2. Vœux 4 à 7 : des choix réalistes et équilibrés. 3. Vœux 8 à 10 : des choix de sécurité pour ne jamais rester sans affectation.","## Pense au bonus géographique (+7 %)","Vérifie toujours dans le guide officiel si la formation est dans ta région et ouvre droit aux +7 % : cela peut inverser ton classement."],srcLabel:"Portail National d'Orientation Universitaire (orientation.tn)"},
    7:{cat:"Bac",title:"Expérience bachelier : réussir sa 1ère année à la Fac malgré la liberté totale",body:["Le grand choc entre le lycée et l'université : personne ne vérifie tes absences chaque matin ni tes cahiers.","## 1. Ne reporte jamais les TD jusqu'aux examens","Les étudiants qui valident dès juin sans rattrapage sont ceux qui refont les fiches de TD chaque semaine, pas les 10 derniers jours.","## 2. Choisis un petit groupe de travail sérieux","Ton entourage en 1ère année fait la différence : un binôme ou trinôme motivé pour partager les résumés te garde sur les rails.","## 3. Décide en connaissance de cause","Écoute ta famille, mais échange aussi avec des étudiants déjà inscrits dans la filière pour connaître les matières et débouchés réels."],srcLabel:"Ministère de l'Enseignement Supérieur (mes.tn)"},
    8:{cat:"Licence",title:"Étudiants en Licence : préparer son dossier Master ou Concours Ingénieur",body:["En Licence, la différence entre un dossier retenu en Master / Concours Spécifique et un refus se joue souvent sur l'anticipation.","## 1. Archive tous tes relevés de notes dès le S1","Garde des copies numériques et papier de chaque relevé et attestation de présence : les délais de dépôt sont souvent très courts.","## 2. Valorise tes projets et ton CV","Pour le Concours Spécifique d'ingénieurs sur dossier, les stages, projets GitHub et engagements associatifs pèsent lourd.","## 3. Rédige une lettre de motivation ciblée","N'envoie jamais la même lettre générique : cite l'école, le parcours visé et ton projet professionnel."],srcLabel:"Concours Spécifique Ingénieurs (MESRS)"},
    9:{cat:"Bien-être",title:"Sommeil & santé mentale : pourquoi les nuits blanches nuisent à tes notes ?",body:["L'habitude de « dormir 3h pour finir le chapitre » est très répandue avant les examens, mais scientifiquement c'est la cause n°1 des trous de mémoire.","## Pourquoi le sommeil est indispensable à la mémoire ?","Pendant le sommeil profond, le cerveau trie et consolide ce que tu as révisé. Réviser épuisé te fait relire la même ligne 4 fois sans rien retenir.","## Une routine simple qui fonctionne","Vise au moins 7h de sommeil régulier, réduis le café après 16h, et marche 20 minutes par jour pour évacuer le stress."],srcLabel:"OMS — Santé mentale et hygiène du sommeil"},
    10:{cat:"Prépa",title:"Témoignage étudiant tunisien : comment j'ai réussi le Concours National Prépa",body:["La Prépa (MP / PC / PT / BG) est un marathon sur 2 ans, pas un sprint d'une semaine.","## 1. Fais tes propres fiches synthétiques","Ne recopie pas tout le cours : crée de petites fiches avec les théorèmes clés, leurs hypothèses d'application et tes erreurs fréquentes en DS.","## 2. La qualité des exercices prime sur la quantité","Mieux vaut résoudre 5 exercices difficiles en profondeur que 30 exercices répétitifs.","## 3. Ne néglige pas les matières dites secondaires","En Tunisie, l'écart au classement final se joue très souvent en français, anglais et informatique."],srcLabel:"DGET — Rapports et annales du Concours National"},
    11:{cat:"Licence",title:"Témoignage Licence : décrocher son premier stage et PFE en Tunisie",body:["La plus grande inquiétude en 3ème année de Licence est de trouver un sujet de PFE et une entreprise d'accueil.","## 1. Commence dès novembre, pas en février","Les grandes entreprises et startups en Tunisie ouvrent leurs campagnes PFE dès l'automne : postuler tôt double tes chances.","## 2. Soigne LinkedIn et tes candidatures directes","Envoie un message court et précis aux responsables techniques avec le lien vers ton portfolio ou GitHub, pas seulement un CV générique.","## 3. Active le réseau des anciens et enseignants","Demande conseil à tes encadrants et aux anciens diplômés de ta faculté : beaucoup d'offres circulent par recommandation."],srcLabel:"ANETI — Emploi et stages en Tunisie"}
  },
  quizzes:{
    riasec:{
      title:"Test d'intérêts professionnels RIASEC (Holland)",
      questions:[
        ["J'aime assembler, réparer ou comprendre le fonctionnement concret des appareils et machines.|R"],
        ["Je préfère le travail de terrain et l'action plutôt que rester assis toute la journée devant un bureau.|R"],
        ["J'apprécie les projets pratiques qui aboutissent à un résultat concret et tangible.|R"],
        ["L'ingénierie de construction, la mécanique, l'électronique ou la manipulation technique m'attirent.|R"],
        ["J'aime rechercher les causes scientifiques des phénomènes et tout comprendre par la logique.|I"],
        ["J'apprécie résoudre des énigmes logiques, coder, analyser des équations ou faire des expériences.|I"],
        ["Avant de décider, je rassemble des faits, je compare les chiffres et je vérifie les preuves.|I"],
        ["J'aime lire et approfondir des sujets en sciences, tech, IA ou médecine.|I"],
        ["J'ai un sens esthétique et j'aime le design, le dessin, la photo ou l'harmonie des formes.|A"],
        ["La routine stricte m'ennuie ; je donne le meilleur quand j'ai de la liberté créative.|A"],
        ["J'aime l'écriture créative, les langues, l'expression artistique ou la création visuelle.|A"],
        ["J'apporte souvent des idées originales différentes des méthodes classiques.|A"],
        ["Je me sens à l'aise pour écouter, expliquer, accompagner ou aider les autres à résoudre leurs problèmes.|S"],
        ["Je préfère les métiers de contact humain direct (enseignement, santé, accompagnement social).|S"],
        ["La coopération et l'esprit d'équipe comptent plus pour moi que la compétition individuelle.|S"],
        ["Il est essentiel que mon métier ait une utilité humaine directe et visible.|S"],
        ["Dans un projet ou une association, je prends naturellement l'initiative et je coordonne le groupe.|E"],
        ["J'ai de la facilité à convaincre, négocier et défendre mes idées face aux autres.|E"],
        ["Je rêve de lancer mon propre projet ou d'occuper un poste de direction et de décision.|E"],
        ["Les défis commerciaux, le management, le droit des affaires et la stratégie me motivent.|E"],
        ["J'aime le travail structuré avec des étapes claires, des tableaux et des règles précises.|C"],
        ["Je suis très rigoureux(se) avec les chiffres, les délais et la vérification sans erreur.|C"],
        ["Je me sens plus à l'aise quand les procédures et lois sont clairement définies.|C"],
        ["Organiser des données, tenir une comptabilité ou bâtir des systèmes fiables me plaît.|C"]
      ]
    },
    bac:{
      title:"Orientation Bac approfondie : quel parcours te correspond ? (20 questions)",
      questions:[
        ["Sur la durée des études, combien d'années es-tu prêt(e) à investir ?",
          "3 ans (Licence appliquée ou fondamentale) pour intégrer vite la vie active|inf:2+ges:2+let:2+art:2",
          "5 ans (Prépa + Ingénieur ou Master) pour une expertise solide|ing:3+inf:2+sci:2+ges:1",
          "6 à 7 ans et plus si le métier le demande (Médecine, Architecture)|san:3+art:2+dro:1"],
        ["Qu'est-ce qui te convainc le plus dans un cours ?",
          "La démonstration mathématique, les équations et la logique algorithmique|inf:3+ing:2+sci:2",
          "Comprendre le corps humain, le vivant et les réactions de laboratoire|san:3+sci:2",
          "Analyser des textes, sociétés, lois ou phénomènes économiques|dro:2+let:2+ens:2+ges:2"],
        ["Dans un grand projet d'équipe, quel rôle prends-tu spontanément ?",
          "Construire la solution technique, le prototype ou le code|inf:3+ing:2",
          "Coordonner l'équipe, gérer le budget et suivre le planning|ges:3+ing:1",
          "Écouter chacun, rédiger le rapport ou soigner la présentation et le design|let:2+art:2+ens:2+dro:1"],
        ["Face à un problème complexe sans solution toute faite, tu :",
          "Le décomposes logiquement et testes des hypothèses jusqu'à ce que ça marche|inf:3+sci:2+ing:2",
          "Cherches les références, cadres juridiques ou modèles économiques existants|dro:3+ges:2",
          "Consultes les personnes concernées et tiens compte de l'impact humain|san:2+ens:3"],
        ["Où t'imagines-tu travailler dans 6 ans ?",
          "Devant des systèmes numériques, données et architectures logicielles|inf:3+ges:1",
          "À l'hôpital, en clinique ou en laboratoire d'analyses et recherche|san:3+sci:2",
          "Sur un chantier, en bureau d'études, usine ou studio de création|ing:3+art:2"],
        ["L'effort quotidien qui ne te fatigue pas mentalement :",
          "Des heures de concentration sur du code, des pannes ou des équations|inf:2+ing:2+sci:3",
          "Mémoriser et relier un grand volume de connaissances médicales ou juridiques|san:2+dro:3",
          "Échanger en continu avec des étudiants, clients ou patients|ens:3+san:2+ges:1+let:1"],
        ["Ton rapport aux chiffres et aux statistiques :",
          "Essentiel : j'aime modéliser, calculer et résoudre en physique/maths|ing:3+inf:2+sci:2",
          "Utile pour la gestion, la finance et la comptabilité|ges:3+inf:1",
          "Je préfère les mots, l'argumentation, l'image ou l'humain|let:3+dro:2+art:2+ens:2"],
        ["En séance de travaux pratiques (TP), tu préfères :",
          "La programmation, la simulation et les circuits|inf:3+ing:2",
          "Le microscope, la biologie et les expériences chimiques|san:2+sci:3",
          "Le dessin technique, les maquettes ou les débats et exposés|art:3+let:2+dro:2"],
        ["Quel type de responsabilité te sens-tu capable d'assumer ?",
          "Des décisions critiques touchant directement la santé et la vie|san:3+ens:1",
          "Gérer des budgets, des entreprises et des dossiers juridiques ou financiers|ges:3+dro:2",
          "Concevoir des infrastructures ou systèmes utilisés par des milliers de personnes|ing:3+inf:2"],
        ["Ta maîtrise des langues et de l'expression écrite/orale :",
          "Mon point fort : rédiger, traduire et argumenter facilement|let:3+dro:2+ens:2",
          "Un outil professionnel pour le business ou la tech|ges:2+inf:1+ing:1",
          "Je suis beaucoup plus à l'aise dans les langages scientifiques et symboliques|sci:3+ing:2+inf:2"],
        ["Quel documentaire capte immédiatement ton attention ?",
          "Intelligence artificielle, cybersécurité et innovations d'ingénierie|inf:3+ing:2",
          "Histoire du droit, économie mondiale et stratégie d'entreprise|dro:2+ges:3",
          "Psychologie, éducation, médecine ou architecture et design|ens:2+san:2+art:3"],
        ["Dans ton futur choix de carrière, ta priorité n°1 :",
          "Insertion rapide, télétravail possible et marché tech dynamique|inf:3+art:1",
          "Stabilité professionnelle et parcours balisé (santé, fonction publique, enseignement)|san:2+dro:2+ens:2",
          "Évoluer vers le management de grandes entreprises ou créer ton entreprise|ges:3+ing:2"],
        ["Le mode d'apprentissage que tu préfères à l'université :",
          "Compétition exigeante sur les scores ou concours national (Prépa / Médecine)|san:2+ing:3+sci:1",
          "Projets pratiques, réalisations concrètes et portfolio|inf:2+art:3+ges:1",
          "Débats d'idées, enquêtes sociales et plaidoiries|dro:2+let:2+ens:3"],
        ["Ton attrait pour la création visuelle, l'espace et le design :",
          "Très fort : l'architecture, le design et l'aménagement m'attirent|art:3+ing:1",
          "Modéré : surtout pour concevoir des interfaces web ou apps|inf:2+let:1",
          "Secondaire : je privilégie l'analyse scientifique ou administrative|sci:2+ges:2+dro:2"],
        ["Si tu devais faire un stage d'observation d'un mois, tu choisirais :",
          "Une équipe de développeurs dans une startup tech|inf:3",
          "Un bureau d'ingénieurs supervisant un pont ou une centrale|ing:3+art:1",
          "Une équipe de médecins ou psychologues dans un centre de soins|san:3+ens:2"],
        ["Ta mémoire retient le plus facilement :",
          "Les lois mathématiques/physiques pour redémontrer les résultats|sci:3+ing:2+inf:2",
          "Les mécanismes biologiques, anatomiques et cliniques détaillés|san:3+sci:1",
          "Les textes, articles de loi et concepts économiques|dro:3+let:2+ges:2"],
        ["Ce qui te ferait fuir un métier à long terme :",
          "Rester au même bureau tous les jours sans créativité ni terrain|art:2+ing:2+ens:1",
          "Gérer en permanence la détresse humaine ou la pression émotionnelle|inf:2+sci:2+ges:1",
          "Être coupé(e) des sciences et technologies dans la paperasse administrative|ing:2+inf:2+san:2"],
        ["Sur un projet de « Ville Intelligente », tu voudrais travailler sur :",
          "Les algorithmes de trafic et la cybersécurité du réseau|inf:3",
          "La conception des bâtiments, espaces verts et réseaux d'énergie|art:2+ing:3",
          "L'impact social, le financement et le cadre réglementaire|ens:2+ges:2+dro:2"],
        ["Les évaluations où tu obtiens tes meilleurs résultats :",
          "Exercices de logique, applications pratiques et projets codés|inf:3+ing:2+art:1",
          "Problèmes scientifiques approfondis et travaux de laboratoire|sci:3+san:2",
          "Études de cas, dissertations, analyse de textes et synthèses|dro:2+ges:2+let:2+ens:2"],
        ["En une phrase, l'impact que tu veux laisser :",
          "Inventer ou bâtir des technologies et infrastructures modernes|ing:3+inf:2+sci:1",
          "Soigner, éduquer et accompagner directement les personnes|san:3+ens:3",
          "Diriger des organisations, défendre le droit ou enrichir la culture|ges:2+dro:2+art:2+let:2"]
      ]
    },
    prepa:{
      title:"Orientation Prépa approfondie : quel profil d'ingénieur ? (10 questions)",
      questions:[
        ["Après 2 ans de prépa, sur quels systèmes veux-tu te spécialiser ?",
          "Logiciels, intelligence artificielle et réseaux cloud|inf:3+ele:1",
          "Ouvrages d'art, énergie ou machines mécaniques|civ:2+mec:2+ele:2",
          "Gestion industrielle, supply chain ou procédés chimiques/biologiques|ind:3+bio:2"],
        ["Dans ton programme de prépa, tu es le/la plus à l'aise en :",
          "Algèbre, algorithmique et probabilités|inf:3+ind:2",
          "Électromagnétisme, traitement du signal et circuits|ele:3+inf:1",
          "Mécanique des solides, thermodynamique ou chimie|mec:2+civ:2+bio:3"],
        ["Pour ton premier stage ingénieur, tu préfères intégrer :",
          "Une équipe R&D logiciel et data|inf:3",
          "Un chantier d'infrastructure ou un bureau d'études structures|civ:3+mec:1",
          "Une ligne de production industrielle ou un labo qualité/procédés|ind:3+bio:2+mec:1"],
        ["Le défi quotidien qui te motive en tant qu'ingénieur :",
          "Optimiser un système informatique ou un algorithme complexe|inf:3+ind:1",
          "Concevoir un réseau télécom haut débit ou d'énergie renouvelable|ele:3",
          "Concevoir une pièce mécanique, un ouvrage ou un procédé durable|mec:3+civ:2+bio:2"],
        ["Quelle place veux-tu donner au management vs l'expertise pure ?",
          "Allier ingénierie, organisation industrielle, logistique et décision|ind:3+civ:1",
          "Viser d'abord une haute technicité en informatique ou électronique|inf:2+ele:3",
          "Équilibrer terrain et physique/chimie appliquée|mec:2+civ:2+bio:2"],
        ["Pour ton PFE (Projet de Fin d'Études), tu choisis sans hésiter :",
          "Un modèle IA de cybersécurité ou de maintenance prédictive|inf:3+ele:1",
          "L'étude de résistance d'un pont ou d'une station de traitement d'eau|civ:3+bio:2",
          "L'automatisation d'une usine ou la conception d'un robot industriel|mec:2+ind:2+ele:2"],
        ["Ce qui t'intéresse le plus d'analyser :",
          "L'information numérique, les données et les ondes|inf:2+ele:3",
          "Les forces, matériaux, fluides et structures|civ:3+mec:3",
          "Les molécules, réactions, procédés biologiques et flux|bio:3+ind:2"],
        ["Quelle compétence veux-tu approfondir après le diplôme ?",
          "Architecture systèmes distribués et cybersécurité|inf:3+ele:1",
          "Management de grands projets et Supply Chain|ind:3+civ:1",
          "Conception industrielle, fabrication ou génie biochimique/environnemental|mec:2+bio:3"],
        ["Ton environnement de travail idéal dans 5 ans :",
          "Entreprise tech ou centre de recherche numérique & télécoms|inf:3+ele:2",
          "BTP, travaux publics ou grands groupes énergétiques|civ:3+ele:2+mec:1",
          "Industrie aéronautique, automobile, pharmaceutique ou agroalimentaire|mec:2+ind:2+bio:3"],
        ["Ta priorité dans le choix d'école (EPT / ENSI / SUP'COM / ENIT / ENIS / ENIG) :",
          "Orientation rapide vers le numérique et les hautes technologies|inf:3+ele:2",
          "Formation polyvalente ouvrant vers la direction industrielle|ind:3+mec:1",
          "Spécialisation solide en génie civil, énergie ou chimie/biotech|civ:2+ele:1+bio:3"]
      ]
    }
  }
};

function trChecklist(c){
  if(!isFr()||!I18N_FR.checklists[c.id])return c;
  return {...c,...I18N_FR.checklists[c.id]};
}
function trNews(n){
  if(!isFr()||!I18N_FR.news[n.id])return n;
  return {...n,...I18N_FR.news[n.id]};
}
function trTip(t){
  if(!isFr()||!I18N_FR.tips[t.id])return t;
  return {...t,...I18N_FR.tips[t.id]};
}
function trDomain(d){
  if(!isFr()||!I18N_FR.domaines[d.id])return d;
  return {...d,...I18N_FR.domaines[d.id]};
}
function trFormation(f){
  if(!isFr()||!f||!I18N_FR.formations[f.id])return f;
  return {...f,...I18N_FR.formations[f.id]};
}
function trPrepaSpec(s){
  if(!isFr()||!s||!I18N_FR.prepaSpecs[s.id])return s;
  return {...s,...I18N_FR.prepaSpecs[s.id]};
}
function trSectionName(id,fallback){return isFr()?(I18N_FR.sections[id]||fallback||id):(fallback||id);}
function trRegionName(id,fallback){return isFr()?(I18N_FR.regions[id]||fallback||id):(fallback||id);}
function trMbti(m){
  if(!isFr()||!m||!I18N_FR.mbti[m.id])return m;
  return {...m,...I18N_FR.mbti[m.id]};
}
function trRiasec(r){
  if(!isFr()||!r||!I18N_FR.riasec[r.id])return r;
  return {...r,...I18N_FR.riasec[r.id]};
}
function trQuiz(q){
  if(!isFr()||!q||!I18N_FR.quizzes[q.id])return q;
  const f=I18N_FR.quizzes[q.id];
  const doms={};
  if(q.domains){
    for(const [k,v] of Object.entries(q.domains)){
      const d=I18N_FR.domaines[q.id+"-"+k];
      doms[k]=d?d.nom:v;
    }
  }
  return {...q,title:f.title,questions:f.questions,domains:q.domains?doms:undefined};
}
