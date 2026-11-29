// Questionnaire « Trouver mon comptable » (économie des créateurs) et calcul de la sélection.
import { BESOINS_CREATEURS, type Besoin, besoin, couvre, min, PROFILS_CREATEURS, profilCreateur } from "./createurs";
import type { Expert } from "./experts";

export type Reponses = {
  profil?: string; // clé de PROFILS_CREATEURS
  etape?: string; // où en est la personne
  revenus: string[]; // d'où viennent ses revenus
  besoins: string[]; // clés de BESOINS_CREATEURS (ou SANS_BESOIN)
  cabinet?: string;
  zone?: string;
};

export type Option = { valeur: string; texte: string; emoji: string; aide?: string };

export const PROFILS: Option[] = PROFILS_CREATEURS.map((p) => ({ valeur: p.cle, texte: p.nom, aide: p.aide, emoji: "" }));

// Où en est la personne : chaque étape appelle des besoins.
export const ETAPES: (Option & { besoins: string[] })[] = [
  { valeur: "lance", emoji: "", texte: "Je me lance", aide: "Premiers revenus, pas encore de statut", besoins: ["statut"] },
  { valeur: "micro", emoji: "", texte: "Je suis en micro-entreprise", aide: "Et je me demande si c'est encore le bon statut", besoins: ["statut", "tva"] },
  { valeur: "societe", emoji: "", texte: "J'ai une société", aide: "SASU, EURL…", besoins: ["statut"] },
  { valeur: "equipe", emoji: "", texte: "J'ai une équipe ou plusieurs sociétés", aide: "Salariés, freelances, holding", besoins: ["equipe", "croissance"] },
];

// D'où viennent les revenus : chaque source appelle un besoin.
export const REVENUS: (Option & { besoin: string })[] = [
  { valeur: "plateformes", emoji: "", texte: "Les plateformes", aide: "YouTube, TikTok, Twitch, Instagram", besoin: "plateformes" },
  { valeur: "marques", emoji: "", texte: "Les marques", aide: "Sponsoring, placements de produit", besoin: "marques" },
  { valeur: "ventes", emoji: "", texte: "Mes ventes", aide: "Produits, formations, abonnements", besoin: "tva" },
  { valeur: "clients", emoji: "", texte: "Des clients", aide: "Montage, production, prestations", besoin: "statut" },
  { valeur: "droits", emoji: "", texte: "Des droits d'auteur", aide: "Illustration, photo, musique, écriture", besoin: "auteur" },
];

export const SANS_BESOIN = "compta";
export const BESOINS: Option[] = [
  { valeur: SANS_BESOIN, emoji: "", texte: "Une compta propre, sans prise de tête" },
  ...BESOINS_CREATEURS.map((b) => ({ valeur: b.cle, texte: b.nom, aide: b.aide, emoji: "" })),
];

export const CABINETS: Option[] = [
  { valeur: "solo", emoji: "", texte: "Un indépendant", aide: "Toujours la même personne au bout du fil" },
  { valeur: "humain", emoji: "", texte: "Un cabinet à taille humaine", aide: "Une petite équipe qui vous connaît" },
  { valeur: "gros", emoji: "", texte: "Une grosse structure", aide: "Des spécialistes pour chaque sujet" },
  { valeur: "egal", emoji: "", texte: "Peu importe", aide: "Tant que c'est le bon" },
];

const METROPOLE = ["Nantes", "Nantes Métropole", "Saint-Herblain", "Rezé", "Orvault", "Vertou", "Saint-Sébastien-sur-Loire", "Carquefou", "Bouguenais", "Sainte-Luce-sur-Loire", "La Chapelle-sur-Erdre", "Basse-Goulaine", "Couëron", "Sautron", "Thouaré-sur-Loire", "Indre", "Bouaye", "Les Sorinières"];
const COTE = ["Saint-Nazaire", "La Baule", "La Baule-Escoublac", "Pornichet", "Pornic", "Guérande", "Le Croisic", "Saint-Brevin-les-Pins", "Trignac", "Montoir-de-Bretagne"];

export const ZONES: Option[] = [
  { valeur: "nantes", emoji: "", texte: "Nantes et sa métropole" },
  { valeur: "cote", emoji: "", texte: "Saint-Nazaire et la côte" },
  { valeur: "ailleurs", emoji: "", texte: "Ailleurs en Loire-Atlantique" },
  { valeur: "visio", emoji: "", texte: "Peu importe, la visio me va" },
];

const zoneDe = (ville: string | null) =>
  !ville ? null : METROPOLE.includes(ville) ? "nantes" : COTE.includes(ville) ? "cote" : "ailleurs";

function tailleCab(effectif: string | null) {
  if (!effectif) return null;
  const max = Number(effectif.split("-").pop());
  return max <= 1 ? "solo" : max <= 10 ? "solo-humain" : max <= 50 ? "humain" : "gros";
}

export type Resultat = { expert: Expert; score: number; raisons: string[] };

// Une note par expert : ce qui le rapproche de la personne, avec la raison à afficher pour chaque point.
// Les besoins choisis explicitement comptent plus que ceux déduits du profil, de l'étape et des revenus.
export function shortlist(experts: Expert[], r: Reponses, n = 5): Resultat[] {
  const profil = r.profil ? profilCreateur(r.profil) : undefined;
  const explicites = r.besoins.map(besoin).filter((b): b is Besoin => !!b);
  const deduits = [
    ...(ETAPES.find((x) => x.valeur === r.etape)?.besoins ?? []),
    ...r.revenus.map((v) => REVENUS.find((x) => x.valeur === v)?.besoin ?? ""),
    ...(profil?.besoins.slice(0, 2) ?? []),
  ]
    .map(besoin)
    .filter((b): b is Besoin => !!b && !explicites.includes(b));
  const deduitsUniques = [...new Set(deduits)];

  const notes = experts.map((e) => {
    let score = 0;
    const raisons: string[] = [];
    if (e.createur) {
      score += 6;
      raisons.push("Spécialiste de l'économie des créateurs");
    }
    for (const b of explicites) {
      const via = couvre(e, b);
      if (via) {
        score += 3;
        if (!e.createur) raisons.push(`${b.court} : ${via}`);
      }
    }
    const clientele = profil?.clienteles.find((c) => e.clienteles.includes(c));
    if (clientele) {
      score += 2;
      raisons.push(`Accompagne déjà des ${min(clientele)}`);
    }
    for (const b of deduitsUniques) {
      const via = couvre(e, b);
      if (via) {
        score += 1.5;
        if (!e.createur) raisons.push(`${b.court} : ${via}`);
      }
    }
    const cab = tailleCab(e.effectif);
    if (r.cabinet && r.cabinet !== "egal" && cab?.includes(r.cabinet)) {
      score += 1.5;
      raisons.push(r.cabinet === "solo" ? "Un interlocuteur unique" : r.cabinet === "humain" ? "Cabinet à taille humaine" : "Une équipe large");
    }
    if (r.etape === "equipe" && cab === "solo") score -= 1;
    if (r.zone && r.zone !== "visio" && zoneDe(e.ville) === r.zone) {
      score += 1;
      raisons.push(`Près de chez vous${e.ville && e.ville !== "Nantes Métropole" ? `, à ${e.ville}` : ""}`);
    }
    if (e.photo) score += 0.3;
    return { expert: e, score, raisons: [...new Set(raisons)].slice(0, 3) };
  });
  return notes.sort((a, b) => b.score - a.score).slice(0, n);
}
