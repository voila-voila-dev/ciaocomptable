// Les rubriques de la barre de navigation : chaque section (un secteur, une expertise, un type de clients)
// a sa propre page, avec en tête les experts mis en avant.
import { type Expert, hash, SECTEURS, teinte } from "./experts";
import { CLIENTELES, EXPERTISES } from "./taxonomie";

export type CleRubrique = "secteurs" | "expertises" | "clients";

export type Rubrique = {
  cle: CleRubrique;
  libelle: string;
  accroche: string;
  // Comment parler de la section dans une phrase : « qui accompagnent déjà {des startups & tech} ».
  intro: (nom: string) => string;
  champ: (e: Expert) => string[];
  sections: Record<string, string>; // nom → emoji
};

export const RUBRIQUES: Rubrique[] = [
  {
    cle: "secteurs",
    libelle: "Secteurs",
    accroche: "Des experts qui connaissent déjà votre métier",
    intro: (n) => `Les experts-comptables qui ont déjà des clients dans le secteur « ${n} ».`,
    champ: (e) => e.specialites,
    sections: SECTEURS,
  },
  {
    cle: "expertises",
    libelle: "Expertises",
    accroche: "Le bon conseil pour le bon sujet",
    intro: (n) => `Les experts-comptables qui conseillent sur « ${n} ».`,
    champ: (e) => [...e.expertises, ...e.expertises_deduites],
    sections: EXPERTISES,
  },
  {
    cle: "clients",
    libelle: "Clients",
    accroche: "Ceux qui ont déjà des clients comme vous",
    intro: (n) => `Les experts-comptables dont la clientèle, ce sont des « ${n} ».`,
    champ: (e) => e.clienteles,
    sections: CLIENTELES,
  },
];

export const rubrique = (cle: string) => RUBRIQUES.find((r) => r.cle === cle);

export const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const sectionDuSlug = (r: Rubrique, s: string) => Object.keys(r.sections).find((n) => slug(n) === s);

export type Section = { nom: string; emoji: string; slug: string; teinte: string; experts: Expert[] };

// Monogramme d'une section (design system : pas d'emoji) : initiales des deux premiers mots porteurs.
const MOTS_VIDES = new Set(["de", "du", "des", "la", "le", "les", "et", "d", "l", "&", "à", "en"]);
export function sigle(nom: string) {
  const mots = nom
    .replace(/[(),'’]/g, " ")
    .split(/\s+/)
    .filter((m) => m && !MOTS_VIDES.has(m.toLowerCase()));
  return (mots.length > 1 ? mots[0][0] + mots[1][0] : (mots[0] ?? "").slice(0, 2)).toUpperCase();
}

// Les sections d'une rubrique qui ont au moins un expert, les plus fournies d'abord.
export function sections(r: Rubrique, experts: Expert[]): Section[] {
  return Object.entries(r.sections)
    .map(([nom]) => ({ nom, emoji: sigle(nom), slug: slug(nom), teinte: teinte(nom), experts: experts.filter((e) => r.champ(e).includes(nom)) }))
    .filter((s) => s.experts.length > 0)
    .sort((a, b) => b.experts.length - a.experts.length);
}

// Les experts « À la une » d'une section : ceux qui paient pour sortir du lot.
// Pas encore de vrais abonnés : pour la démo, on en tire jusqu'à 3 parmi les profils avec photo,
// de façon stable mais différente d'une section à l'autre.
export function aLaUne(nom: string, experts: Expert[], n = 3): Expert[] {
  return experts
    .filter((e) => e.photo && e.specialites.length > 0)
    .sort((a, b) => hash(nom + a.id) - hash(nom + b.id))
    .slice(0, n);
}
