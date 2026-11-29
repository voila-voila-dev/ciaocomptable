// Les rubriques de la barre de navigation (économie des créateurs) : chaque section (un profil de créateur,
// un besoin) a sa propre page, avec en tête les experts mis en avant.
import { BESOINS_CREATEURS, besoinsDe, min, PROFILS_CREATEURS, profilsDe } from "./createurs";
import { type Expert, hash, teinte } from "./experts";

export type CleRubrique = "createurs" | "besoins";

export type Rubrique = {
  cle: CleRubrique;
  libelle: string;
  accroche: string;
  intro: (nom: string) => string;
  champ: (e: Expert) => string[];
  sections: Record<string, string>; // nom → (inutilisé, monogramme calculé)
};

export const RUBRIQUES: Rubrique[] = [
  {
    cle: "createurs",
    libelle: "Créateurs",
    accroche: "Des experts pour votre façon de créer",
    intro: (n) => `Les experts-comptables les plus proches des besoins des ${min(n)}.`,
    champ: (e) => profilsDe(e).map((p) => p.nom),
    sections: Object.fromEntries(PROFILS_CREATEURS.map((p) => [p.nom, ""])),
  },
  {
    cle: "besoins",
    libelle: "Besoins",
    accroche: "Le bon conseil pour chaque sujet de créateur",
    intro: (n) => `Les experts-comptables qui maîtrisent « ${n} », et la compétence sur laquelle ils s'appuient.`,
    champ: (e) => besoinsDe(e).map((b) => b.nom),
    sections: Object.fromEntries(BESOINS_CREATEURS.map((b) => [b.nom, ""])),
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
    .filter((s) => s.experts.length > 0);
}

// Les experts « À la une » d'une section : d'abord les spécialistes des créateurs vérifiés, puis, pour la démo,
// jusqu'à 3 profils avec photo tirés de façon stable mais différente d'une section à l'autre.
export function aLaUne(nom: string, experts: Expert[], n = 3): Expert[] {
  return experts
    .filter((e) => e.photo)
    .sort((a, b) => Number(b.createur) - Number(a.createur) || hash(nom + a.id) - hash(nom + b.id))
    .slice(0, n);
}
