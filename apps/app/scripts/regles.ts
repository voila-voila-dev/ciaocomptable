// Règles de classement partagées par les imports (experts LinkedIn du 44, cabinets de l'Ordre).
import type { Clientele, Expertise } from "../src/taxonomie";

export type Regle<T> = [T, RegExp];

// Expertises déclarées (export) ou affichées par le cabinet (site, profil LinkedIn).
export const reglesExpertises: Regle<Expertise>[] = [
  ["Création & reprise d'entreprise", /cr[ée]ation|reprise|repreneur|cr[ée]ateur|pr[ée]visionnel/i],
  ["Transmission & cession", /transmission|cession|rachat|acquisition|achats et ventes|[ée]valuation|c[ée]dant/i],
  ["Levée de fonds & financement", /financement|bpifrance|lev[ée]e de fonds/i],
  ["CIR, CII & innovation", /innovation|cr[ée]dit d.imp[ôo]t recherche|\bCIR\b|\bJEI\b/i],
  ["Holding & structuration de groupe", /holding|structuration|restructuration de groupe|int[ée]gration fiscale|montage/i],
  ["Rémunération & fiscalité du dirigeant", /dirigeant|r[ée]mun[ée]ration|optimisation fiscale/i],
  ["Patrimoine & immobilier (LMNP, SCI)", /patrimoin|lmnp|\bSCI\b|marchands? de biens|bailleur/i],
  ["Fiscalité internationale & expatriation", /international|expatri|non-r[ée]sident|pilier 2|soci[ée]t[ée]s [ée]trang[èe]res/i],
  ["TVA & e-commerce", /tva internationale|e-commer|amazon/i],
  ["Paie, RH & droit social", /paie|\bRH\b|social|ressources humaines|droit du travail|lucca/i],
  ["Juridique & droit des sociétés", /juridique|droit des (soci[ée]t[ée]s|affaires)|selarl/i],
  ["Pilotage, trésorerie & DAF externalisé", /pilotage|tableaux? de bord|tr[ée]sorerie|daf|contr[ôo]le de gestion|reporting financier|suivi financier|conseil en gestion/i],
  ["Audit & commissariat aux comptes", /audit|commissa|\bCAC\b/i],
  ["Consolidation & IFRS", /consolidation|ifrs/i],
  ["Digitalisation & facture électronique", /digital|num[ée]rique|pennylane|tiime|factur(e|ation) [ée]lectronique|en ligne|d[ée]mat[ée]rialis/i],
  ["RSE & CSRD", /\bRSE\b|csrd|\besg\b|extra-financi|durable|transition [ée]cologique/i],
  ["Entreprises en difficulté", /restructuring|difficult[ée]s/i],
  ["Installation des professions libérales", /pharmacie|selarl/i],
  ["Fiscalité agricole & aides PAC", /\bPAC\b|agricole/i],
  ["Gestion associative & subventions", /associati|fondation/i],
];

// Ce qu'un conseiller qui suit ces secteurs maîtrise presque toujours, même si rien ne le dit encore.
export const expertisesParSecteur: Record<string, Expertise[]> = {
  "Startups & tech": ["Levée de fonds & financement", "CIR, CII & innovation"],
  "Groupes & filiales internationales": ["Fiscalité internationale & expatriation", "Holding & structuration de groupe", "Consolidation & IFRS"],
  "Immobilier & patrimoine": ["Patrimoine & immobilier (LMNP, SCI)", "Holding & structuration de groupe"],
  "E-commerce & digital": ["TVA & e-commerce", "Digitalisation & facture électronique"],
  "Santé (médical & paramédical)": ["Installation des professions libérales"],
  Pharmacie: ["Installation des professions libérales", "Transmission & cession"],
  "Professions libérales du droit & du chiffre": ["Installation des professions libérales"],
  "Agriculture & viticulture": ["Fiscalité agricole & aides PAC", "Transmission & cession"],
  "Associations & ESS": ["Gestion associative & subventions"],
  "Hôtellerie-restauration (CHR)": ["Création & reprise d'entreprise", "Pilotage, trésorerie & DAF externalisé"],
  "Commerce de détail & franchises": ["Création & reprise d'entreprise"],
  "BTP & artisans": ["Pilotage, trésorerie & DAF externalisé"],
  "Industrie & PME manufacturières": ["Transmission & cession", "CIR, CII & innovation"],
  "Services B2B & conseil": ["Rémunération & fiscalité du dirigeant"],
  "Maritime, nautisme & pêche": ["Fiscalité internationale & expatriation"],
  "Transport & logistique": ["Fiscalité internationale & expatriation"],
};

export const reglesClienteles: Regle<Clientele>[] = [
  ["Freelances & indépendants", /freelance|ind[ée]pendant|consultant|auto-entrepr|micro-entrepr|entrepreneurs? ind/i],
  ["Créateurs & startups", /cr[ée]ateur|start-?up|innovant|repreneur/i],
  ["TPE, artisans & commerçants", /\bTPE|artisan|commer[çc]ant|garagiste|restaurateur|commerces/i],
  ["PME", /\bPME|dirigeants/i],
  ["ETI & groupes", /\bETI\b|groupe|filiale|LBO|cot[ée]s|[ée]trang[èe]res/i],
  ["Professions libérales", /lib[ée]ra|m[ée]decin|dentiste|pharmac|v[ée]t[ée]rinaire|avocat|param[ée]dica|officine/i],
  ["Associations & ESS", /associati|\bESS\b|coop[ée]rative|SCOP|fondation/i],
  ["Investisseurs immobiliers", /investisseur|LMNP|\bSCI\b|propri[ée]taire|bailleur|fonci[èe]re|promoteur|marchands? de biens/i],
];

export const clientelesParSecteur: Record<string, Clientele[]> = {
  "Startups & tech": ["Créateurs & startups"],
  "Groupes & filiales internationales": ["ETI & groupes"],
  "Immobilier & patrimoine": ["Investisseurs immobiliers"],
  "Associations & ESS": ["Associations & ESS"],
  "Santé (médical & paramédical)": ["Professions libérales"],
  Pharmacie: ["Professions libérales"],
  "Professions libérales du droit & du chiffre": ["Professions libérales"],
  "BTP & artisans": ["TPE, artisans & commerçants"],
  "Commerce de détail & franchises": ["TPE, artisans & commerçants"],
  "Hôtellerie-restauration (CHR)": ["TPE, artisans & commerçants"],
  "Industrie & PME manufacturières": ["PME"],
  "E-commerce & digital": ["Freelances & indépendants", "Créateurs & startups"],
};

export const trouver = <T,>(regles: Regle<T>[], texte: string) => regles.filter(([, re]) => re.test(texte)).map(([v]) => v);
export const unique = <T,>(l: T[]) => [...new Set(l)];

// Secteurs (mêmes libellés que les tags LinkedIn du 44), repérés dans les spécialités de l'Ordre et le site du cabinet.
export const reglesSecteurs: Regle<string>[] = [
  ["BTP & artisans", /\bBTP\b|b[âa]timent|artisan|construction/i],
  ["Associations & ESS", /associati|\bESS\b|[ée]conomie sociale|fondation/i],
  ["Immobilier & patrimoine", /immobili|\bLMNP\b|\bSCI\b|patrimoin|marchands? de biens/i],
  ["Commerce de détail & franchises", /commer[çc]ant|commerce de d[ée]tail|franchis|boutique|magasin/i],
  ["Hôtellerie-restauration (CHR)", /h[ôo]tel|restaura|\bCHR\b|caf[ée]s?-|bars?\b/i],
  ["Startups & tech", /start-?up|jeunes? entreprises? innovantes?|\bJEI\b|lev[ée]e de fonds|saas/i],
  ["Industrie & PME manufacturières", /industri|manufactur|usine/i],
  ["Santé (médical & paramédical)", /m[ée]decin|m[ée]dical|param[ée]dical|infirmi|kin[ée]|dentiste|sant[ée]/i],
  ["Agriculture & viticulture", /agricol|agricult|viticult|vigneron|exploitants? agricoles?|\bPAC\b/i],
  ["Groupes & filiales internationales", /filiales?|groupes? (internationa|[ée]trang)|implantation en france|expanding your business/i],
  ["Sport, culture & loisirs", /sport|culture|artistes?|spectacle|loisirs/i],
  ["Professions libérales du droit & du chiffre", /avocats?|notaires?|huissiers?|professions? juridiques?/i],
  ["E-commerce & digital", /e-?commerce|amazon|shopify|marketplace|vente en ligne/i],
  ["Maritime, nautisme & pêche", /maritime|nautis|p[êe]che|marins?\b/i],
  ["Pharmacie", /pharmac|officine/i],
  ["Automobile & garages", /garag|automobile|concession/i],
  ["Transport & logistique", /transport|logisti/i],
];

// Nombre de passages qui citent la règle : sur un site, un mot isolé (menu, pied de page) ne suffit pas.
export const compterRegles = <T,>(regles: Regle<T>[], texte: string) =>
  new Map(regles.map(([v, re]) => [v, texte.match(new RegExp(re.source, "gi"))?.length ?? 0] as const));
