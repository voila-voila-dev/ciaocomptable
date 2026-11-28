// Vocabulaire commun à l'import et à l'interface : expertises de conseil et types de clients.

export const EXPERTISES = {
  "Création & reprise d'entreprise": "🌱",
  "Transmission & cession": "🤝",
  "Levée de fonds & financement": "💸",
  "CIR, CII & innovation": "🧪",
  "Holding & structuration de groupe": "🏛️",
  "Rémunération & fiscalité du dirigeant": "🧾",
  "Patrimoine & immobilier (LMNP, SCI)": "🏠",
  "Fiscalité internationale & expatriation": "🌍",
  "TVA & e-commerce": "🛒",
  "Paie, RH & droit social": "👥",
  "Juridique & droit des sociétés": "⚖️",
  "Pilotage, trésorerie & DAF externalisé": "📈",
  "Audit & commissariat aux comptes": "🔎",
  "Consolidation & IFRS": "🧮",
  "Digitalisation & facture électronique": "💻",
  "RSE & CSRD": "🌿",
  "Entreprises en difficulté": "🛟",
  "Installation des professions libérales": "🩺",
  "Fiscalité agricole & aides PAC": "🌾",
  "Gestion associative & subventions": "💚",
} as const;
export type Expertise = keyof typeof EXPERTISES;

export const CLIENTELES = {
  "Freelances & indépendants": "🧑‍💻",
  "Créateurs & startups": "🚀",
  "TPE, artisans & commerçants": "🏪",
  PME: "🏢",
  "ETI & groupes": "🏙️",
  "Professions libérales": "🩺",
  "Associations & ESS": "🤝",
  "Investisseurs immobiliers": "🏠",
} as const;
export type Clientele = keyof typeof CLIENTELES;
