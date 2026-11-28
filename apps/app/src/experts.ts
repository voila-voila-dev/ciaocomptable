import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

export type Expert = {
  id: number;
  prenom: string;
  nom: string;
  titre: string | null;
  ville: string | null;
  cabinet: string | null;
  site_web: string | null;
  effectif: string | null;
  linkedin: string | null;
  photo: string | null;
  specialites: string[];
  expertises: string[];
  expertises_deduites: string[];
  clienteles: string[];
  typologie_clients: string | null;
  generaliste: boolean;
};

export type Ligne = Omit<Expert, "specialites" | "expertises" | "expertises_deduites" | "clienteles" | "generaliste"> & {
  specialites: string;
  expertises: string;
  expertises_deduites: string;
  clienteles: string;
  generaliste: number;
};

export const versExpert = (l: Ligne): Expert => ({
  ...l,
  specialites: JSON.parse(l.specialites),
  expertises: JSON.parse(l.expertises),
  expertises_deduites: [], // les expertises « probables » (déduites du secteur) ne sont plus montrées
  clienteles: JSON.parse(l.clienteles),
  generaliste: l.generaliste === 1,
});

export const SQL_EXPERTS = "SELECT * FROM experts ORDER BY generaliste, photo IS NULL, nom";

export const listerExperts = createServerFn({ method: "GET" }).handler(async () => {
  // Les profils avec une spécialité d'abord, puis ceux avec photo.
  const { results } = await env.DB.prepare(SQL_EXPERTS).all<Ligne>();
  return results.map(versExpert);
});

export const lireExpert = createServerFn({ method: "GET" })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    const ligne = await env.DB.prepare("SELECT * FROM experts WHERE id = ?").bind(id).first<Ligne>();
    return ligne ? versExpert(ligne) : null;
  });

export function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

// Une couleur de la marque par spécialité, pour que les étiquettes se reconnaissent d'un coup d'œil.
const teintes = [
  "bg-pistache-clair",
  "bg-framboise-clair",
  "bg-abricot-clair",
  "bg-citron-clair",
  "bg-lavande",
  "bg-ciel",
];
export const teinte = (s: string) => teintes[hash(s) % teintes.length];

// Visuel de couverture quand il n'y a pas de photo : dégradé + couleur des initiales.
const couvertures = [
  "from-pistache-clair to-pistache text-basilic",
  "from-framboise-clair to-framboise text-encre",
  "from-abricot-clair to-abricot text-encre",
  "from-citron-clair to-citron text-encre",
  "from-lavande to-ciel text-encre",
  "from-creme to-pistache text-basilic",
];
export const couverture = (s: string) => couvertures[hash(s) % couvertures.length];

// Les titres LinkedIn sont libres ("EXPERT COMPTABLE associé et Président") : on en tire des rôles propres.
export function roles(titre: string | null): string[] {
  const t = (titre ?? "").toLowerCase();
  const r: string[] = [];
  if (/associ/.test(t)) r.push(/associée/.test(t) ? "Associée" : "Associé");
  if (/commissaire|cac\b/.test(t)) r.push("CAC");
  return r;
}

// Dans quoi je m'embarque : la taille de la structure, lisible d'un coup d'œil.
export function tailleCabinet(effectif: string | null): { emoji: string; libelle: string } | null {
  if (!effectif) return null;
  const max = Number(effectif.split("-").pop());
  if (max <= 1) return { emoji: "🙋", libelle: "À son compte" };
  if (max <= 10) return { emoji: "🏡", libelle: `Petit cabinet · ${effectif} pers.` };
  if (max <= 50) return { emoji: "🏠", libelle: `Cabinet indépendant · ${effectif} pers.` };
  if (max <= 200) return { emoji: "🏢", libelle: `Cabinet régional · ${effectif} pers.` };
  return { emoji: "🏙️", libelle: `Grand réseau · ${effectif.split("-")[0]}+ pers.` };
}

export const SECTEURS: Record<string, string> = {
  "BTP & artisans": "🏗️",
  "Associations & ESS": "🤝",
  "Immobilier & patrimoine": "🏠",
  "Commerce de détail & franchises": "🛍️",
  "Hôtellerie-restauration (CHR)": "🍽️",
  "Startups & tech": "🚀",
  "Industrie & PME manufacturières": "🏭",
  "Santé (médical & paramédical)": "🩺",
  "Agriculture & viticulture": "🍇",
  "Services B2B & conseil": "💼",
  "Groupes & filiales internationales": "🌍",
  "Sport, culture & loisirs": "🎭",
  "Professions libérales du droit & du chiffre": "⚖️",
  "E-commerce & digital": "🛒",
  "Maritime, nautisme & pêche": "⛵",
  "Pharmacie": "💊",
  "Automobile & garages": "🚗",
  "Transport & logistique": "🚚",
};
export const emoji = (specialite: string) => SECTEURS[specialite] ?? "📊";
