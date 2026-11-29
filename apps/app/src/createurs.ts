// Économie des créateurs : profils de créateurs, besoins, et rapprochement avec les compétences réelles des experts.
//
// Les données des experts (secteurs, expertises, clientèles) ne parlent pas encore de créateurs. On relie donc
// chaque besoin de créateur aux compétences qui y répondent vraiment (ex. revenus YouTube → fiscalité internationale),
// et la raison affichée dit toujours laquelle : pas de fausse spécialité.
// Un expert vérifié comme spécialiste des créateurs porte `createur: true` (colonne experts.createurs) :
// il couvre tous les profils et tous les besoins, et passe en tête.

import type { Expert } from "./experts";
import type { Clientele, Expertise } from "./taxonomie";

export type Besoin = {
  cle: string;
  nom: string; // titre (menu, page, questionnaire)
  court: string; // dans une raison : « {court} : fiscalité internationale »
  aide: string;
  expertises: Expertise[];
  secteurs?: string[];
};

export const BESOINS_CREATEURS: Besoin[] = [
  {
    cle: "plateformes",
    nom: "Revenus des plateformes et de l'étranger",
    court: "Revenus des plateformes",
    aide: "YouTube, TikTok, Twitch, revenus versés depuis l'étranger",
    expertises: ["Fiscalité internationale & expatriation", "TVA & e-commerce"],
    secteurs: ["E-commerce & digital"],
  },
  {
    cle: "marques",
    nom: "Contrats de marque et sponsoring",
    court: "Partenariats de marque",
    aide: "Facturer les marques, produits offerts, contrats",
    expertises: ["Juridique & droit des sociétés", "TVA & e-commerce"],
  },
  {
    cle: "tva",
    nom: "TVA et facturation",
    court: "TVA et facturation",
    aide: "Franchise, TVA des plateformes étrangères, facture électronique",
    expertises: ["TVA & e-commerce", "Digitalisation & facture électronique"],
  },
  {
    cle: "statut",
    nom: "Choisir son statut et se rémunérer",
    court: "Statut et rémunération",
    aide: "Micro-entreprise, SASU ou EURL, salaire ou dividendes",
    expertises: ["Création & reprise d'entreprise", "Rémunération & fiscalité du dirigeant"],
  },
  {
    cle: "auteur",
    nom: "Statut d'artiste-auteur",
    court: "Artiste-auteur",
    aide: "URSSAF artistes-auteurs, BNC, droits d'auteur",
    expertises: ["Installation des professions libérales"],
    secteurs: ["Sport, culture & loisirs"],
  },
  {
    cle: "equipe",
    nom: "Agence ou studio : équipe et freelances",
    court: "Équipe et freelances",
    aide: "Paie, monteurs et freelances, trésorerie",
    expertises: ["Paie, RH & droit social", "Pilotage, trésorerie & DAF externalisé"],
  },
  {
    cle: "croissance",
    nom: "Holding et levée de fonds",
    court: "Structuration",
    aide: "Plusieurs sociétés, investir, lever des fonds",
    expertises: ["Holding & structuration de groupe", "Levée de fonds & financement"],
  },
  {
    cle: "outils",
    nom: "Compta en ligne et outils",
    court: "Compta en ligne",
    aide: "Banque en ligne, justificatifs, tableau de bord",
    expertises: ["Digitalisation & facture électronique"],
    secteurs: ["Startups & tech", "E-commerce & digital"],
  },
];

export type ProfilCreateur = {
  cle: string;
  nom: string;
  court: string; // pastille du hero, filtre
  aide: string;
  besoins: string[]; // clés de BESOINS_CREATEURS, du plus au moins important
  clienteles: Clientele[];
};

export const PROFILS_CREATEURS: ProfilCreateur[] = [
  {
    cle: "influence",
    nom: "Influenceurs et créateurs de contenu",
    court: "Influenceurs",
    aide: "Instagram, TikTok, partenariats de marque",
    besoins: ["marques", "plateformes", "tva", "statut"],
    clienteles: ["Freelances & indépendants", "Créateurs & startups"],
  },
  {
    cle: "video",
    nom: "YouTubeurs et streamers",
    court: "YouTubeurs",
    aide: "YouTube, Twitch, revenus publicitaires",
    besoins: ["plateformes", "tva", "statut", "croissance"],
    clienteles: ["Freelances & indépendants", "Créateurs & startups"],
  },
  {
    cle: "podcast",
    nom: "Podcasteurs",
    court: "Podcasteurs",
    aide: "Sponsoring, abonnements, droits",
    besoins: ["marques", "statut", "auteur"],
    clienteles: ["Freelances & indépendants", "Créateurs & startups"],
  },
  {
    cle: "montage",
    nom: "Monteurs vidéo et motion designers",
    court: "Monteurs vidéo",
    aide: "Freelances de la création",
    besoins: ["statut", "tva", "outils"],
    clienteles: ["Freelances & indépendants"],
  },
  {
    cle: "agence",
    nom: "Agences et studios de production",
    court: "Agences et studios",
    aide: "Une équipe, des freelances, plusieurs clients",
    besoins: ["equipe", "croissance", "tva"],
    clienteles: ["PME", "Créateurs & startups"],
  },
  {
    cle: "auteur",
    nom: "Artistes-auteurs",
    court: "Artistes-auteurs",
    aide: "Illustration, photo, musique, écriture",
    besoins: ["auteur", "statut", "tva"],
    clienteles: ["Freelances & indépendants", "Professions libérales"],
  },
];

export const besoin = (cle: string) => BESOINS_CREATEURS.find((b) => b.cle === cle);
export const profilCreateur = (cle: string) => PROFILS_CREATEURS.find((p) => p.cle === cle);

// Minuscule en tête, sauf les sigles (PME, TVA…).
export const min = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

// La compétence réelle de l'expert qui répond au besoin (pour la raison affichée), ou null.
export function couvre(e: Expert, b: Besoin): string | null {
  if (e.createur) return "spécialiste des créateurs";
  const exp = b.expertises.find((x) => e.expertises.includes(x));
  if (exp) return min(exp);
  const sec = b.secteurs?.find((s) => e.specialites.includes(s));
  return sec ? min(sec) : null;
}

export const besoinsDe = (e: Expert) => BESOINS_CREATEURS.filter((b) => couvre(e, b));

// Un expert correspond à un profil s'il a déjà ce type de clients et couvre au moins un de ses besoins,
// ou s'il couvre au moins deux de ses besoins.
export function correspond(e: Expert, p: ProfilCreateur) {
  if (e.createur) return true;
  const couverts = p.besoins.filter((c) => couvre(e, besoin(c)!)).length;
  const clientele = p.clienteles.some((c) => e.clienteles.includes(c));
  return (clientele && couverts >= 1) || couverts >= 2;
}

export const profilsDe = (e: Expert) => PROFILS_CREATEURS.filter((p) => correspond(e, p));
