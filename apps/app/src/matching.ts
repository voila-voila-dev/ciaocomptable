// Questionnaire « Trouver mon comptable » et calcul de la shortlist.
import type { Expert } from "./experts";
import { SECTEURS } from "./experts";
import type { Clientele, Expertise } from "./taxonomie";

export type Reponses = {
  profil?: string;
  secteur?: string;
  taille?: string;
  besoins: string[];
  cabinet?: string;
  zone?: string;
};

export type Option = { valeur: string; texte: string; emoji: string; aide?: string };

export const PROFILS: (Option & { clientele: Clientele })[] = [
  { valeur: "lance", emoji: "🌱", texte: "Je me lance", aide: "Création ou reprise", clientele: "Créateurs & startups" },
  { valeur: "freelance", emoji: "🧑‍💻", texte: "Freelance ou indépendant", clientele: "Freelances & indépendants" },
  { valeur: "tpe", emoji: "🏪", texte: "TPE, artisan ou commerçant", clientele: "TPE, artisans & commerçants" },
  { valeur: "pme", emoji: "🏢", texte: "PME qui grandit", clientele: "PME" },
  { valeur: "groupe", emoji: "🏙️", texte: "ETI ou groupe", clientele: "ETI & groupes" },
  { valeur: "liberal", emoji: "🩺", texte: "Profession libérale", aide: "Santé, droit, conseil…", clientele: "Professions libérales" },
  { valeur: "asso", emoji: "🤝", texte: "Association", clientele: "Associations & ESS" },
  { valeur: "immo", emoji: "🏠", texte: "J'investis dans l'immobilier", aide: "LMNP, SCI", clientele: "Investisseurs immobiliers" },
];

export const AUTRE_SECTEUR = "autre";
export const SECTEURS_OPTIONS: Option[] = [
  ...Object.entries(SECTEURS)
    .filter(([s]) => s !== "Associations & ESS" && s !== "Immobilier & patrimoine")
    .map(([s, emoji]) => ({ valeur: s, texte: s, emoji })),
  { valeur: AUTRE_SECTEUR, texte: "Autre chose", emoji: "🧭" },
];

export const TAILLES: Option[] = [
  { valeur: "1", emoji: "🙋", texte: "Juste moi" },
  { valeur: "2-10", emoji: "👥", texte: "2 à 10 personnes" },
  { valeur: "11-50", emoji: "🏠", texte: "11 à 50 personnes" },
  { valeur: "50+", emoji: "🏢", texte: "Plus de 50 personnes" },
];

export const SANS_BESOIN = "compta";
export const BESOINS: (Option & { expertise?: Expertise })[] = [
  { valeur: SANS_BESOIN, emoji: "🧘", texte: "Une compta propre, sans prise de tête" },
  { valeur: "creation", emoji: "🌱", texte: "Créer ou reprendre une boîte", expertise: "Création & reprise d'entreprise" },
  { valeur: "remuneration", emoji: "🧾", texte: "Me payer au mieux (salaire, dividendes)", expertise: "Rémunération & fiscalité du dirigeant" },
  { valeur: "paie", emoji: "👥", texte: "Embaucher, gérer la paie", expertise: "Paie, RH & droit social" },
  { valeur: "tresorerie", emoji: "📈", texte: "Piloter ma tréso, avoir un vrai DAF", expertise: "Pilotage, trésorerie & DAF externalisé" },
  { valeur: "levee", emoji: "💸", texte: "Lever des fonds, trouver un financement", expertise: "Levée de fonds & financement" },
  { valeur: "holding", emoji: "🏛️", texte: "Monter une holding", expertise: "Holding & structuration de groupe" },
  { valeur: "immo", emoji: "🏠", texte: "Investir dans l'immo (LMNP, SCI)", expertise: "Patrimoine & immobilier (LMNP, SCI)" },
  { valeur: "international", emoji: "🌍", texte: "Bosser avec l'étranger, m'expatrier", expertise: "Fiscalité internationale & expatriation" },
  { valeur: "ecommerce", emoji: "🛒", texte: "Vendre en ligne (TVA, marketplaces)", expertise: "TVA & e-commerce" },
  { valeur: "cir", emoji: "🧪", texte: "Financer ma R&D (CIR, CII)", expertise: "CIR, CII & innovation" },
  { valeur: "transmission", emoji: "🤝", texte: "Vendre ou transmettre ma boîte", expertise: "Transmission & cession" },
  { valeur: "difficulte", emoji: "🛟", texte: "Traverser une passe difficile", expertise: "Entreprises en difficulté" },
  { valeur: "subventions", emoji: "💚", texte: "Gérer subventions et bénévoles", expertise: "Gestion associative & subventions" },
];

export const CABINETS: Option[] = [
  { valeur: "solo", emoji: "🙋", texte: "Un indépendant", aide: "Toujours la même personne au bout du fil" },
  { valeur: "humain", emoji: "🏡", texte: "Un cabinet à taille humaine", aide: "Une petite équipe qui te connaît" },
  { valeur: "gros", emoji: "🏢", texte: "Une grosse structure", aide: "Des spécialistes pour chaque sujet" },
  { valeur: "egal", emoji: "🤷", texte: "Peu importe", aide: "Tant que c'est le bon" },
];

const METROPOLE = ["Nantes", "Nantes Métropole", "Saint-Herblain", "Rezé", "Orvault", "Vertou", "Saint-Sébastien-sur-Loire", "Carquefou", "Bouguenais", "Sainte-Luce-sur-Loire", "La Chapelle-sur-Erdre", "Basse-Goulaine", "Couëron", "Sautron", "Thouaré-sur-Loire", "Indre", "Bouaye", "Les Sorinières"];
const COTE = ["Saint-Nazaire", "La Baule", "La Baule-Escoublac", "Pornichet", "Pornic", "Guérande", "Le Croisic", "Saint-Brevin-les-Pins", "Trignac", "Montoir-de-Bretagne"];

export const ZONES: Option[] = [
  { valeur: "nantes", emoji: "🐘", texte: "Nantes et sa métropole" },
  { valeur: "cote", emoji: "🌊", texte: "Saint-Nazaire et la côte" },
  { valeur: "ailleurs", emoji: "🌳", texte: "Ailleurs en Loire-Atlantique" },
  { valeur: "visio", emoji: "💻", texte: "Peu importe, la visio me va" },
];

const zoneDe = (ville: string | null) =>
  !ville ? null : METROPOLE.includes(ville) ? "nantes" : COTE.includes(ville) ? "cote" : "ailleurs";

function tailleCab(effectif: string | null) {
  if (!effectif) return null;
  const max = Number(effectif.split("-").pop());
  return max <= 1 ? "solo" : max <= 10 ? "solo-humain" : max <= 50 ? "humain" : "gros";
}

// Minuscule en tête, sauf les sigles (PME, CIR…).
const min = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

export type Resultat = { expert: Expert; score: number; raisons: string[] };

// Une note par expert : ce qu'il a en commun avec la personne, avec la raison à afficher pour chaque point.
export function shortlist(experts: Expert[], r: Reponses, n = 5): Resultat[] {
  const profil = PROFILS.find((p) => p.valeur === r.profil);
  const secteur =
    r.profil === "asso" ? "Associations & ESS" : r.profil === "immo" ? "Immobilier & patrimoine" : r.secteur;
  const besoins = BESOINS.filter((b) => r.besoins.includes(b.valeur) && b.expertise);
  if (r.profil === "lance" && !besoins.some((b) => b.valeur === "creation"))
    besoins.push(BESOINS.find((b) => b.valeur === "creation")!);

  const notes = experts.map((e) => {
    let score = 0;
    const raisons: string[] = [];
    if (secteur && secteur !== AUTRE_SECTEUR && e.specialites.includes(secteur)) {
      score += 5;
      raisons.push(`Spécialiste ${min(secteur)}`);
    }
    if (profil && e.clienteles.includes(profil.clientele)) {
      score += 3;
      raisons.push(`Accompagne déjà des ${min(profil.clientele)}`);
    }
    if ((r.taille === "11-50" && e.clienteles.includes("PME")) || (r.taille === "50+" && e.clienteles.includes("ETI & groupes")))
      score += 1;
    for (const b of besoins) {
      if (e.expertises.includes(b.expertise!)) {
        score += 3;
        raisons.push(`Expert en ${min(b.expertise!)}`);
      } else if (e.expertises_deduites.includes(b.expertise!)) {
        score += 1.5;
        raisons.push(`Connaît bien : ${min(b.expertise!)}`);
      }
    }
    const cab = tailleCab(e.effectif);
    if (r.cabinet && r.cabinet !== "egal" && cab?.includes(r.cabinet)) {
      score += 1.5;
      raisons.push(r.cabinet === "solo" ? "Un interlocuteur unique" : r.cabinet === "humain" ? "Cabinet à taille humaine" : "Une équipe large");
    }
    if (r.taille === "50+" && cab === "solo") score -= 1;
    if (r.zone && r.zone !== "visio" && zoneDe(e.ville) === r.zone) {
      score += 1;
      raisons.push(`Près de chez toi${e.ville && e.ville !== "Nantes Métropole" ? `, à ${e.ville}` : ""}`);
    }
    if (e.photo) score += 0.3;
    if (e.generaliste && secteur && secteur !== AUTRE_SECTEUR) score -= 0.5;
    return { expert: e, score, raisons: raisons.slice(0, 3) };
  });
  return notes.sort((a, b) => b.score - a.score).slice(0, n);
}
