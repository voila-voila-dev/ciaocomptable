// Transforme l'export (CSV + photos) en seed SQL pour D1.
// Usage : bun scripts/import-experts.ts <dossier export>
// Écrit .seed/experts.sql et copie les photos dans public/photos (les deux sont ignorés par git).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { CLIENTELES, type Clientele, type Expertise } from "../src/taxonomie";

const exportDir = process.argv[2];
if (!exportDir) {
  console.error("Usage : bun scripts/import-experts.ts <dossier export>");
  process.exit(1);
}

function parseCsv(text: string, sep = ";"): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) row.push(field), (field = "");
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field), rows.push(row), (row = []), (field = "");
    } else field += c;
  }
  if (field || row.length) row.push(field), rows.push(row);
  return rows.filter((r) => r.some((f) => f.trim()));
}

// "COLAS DES FRANCS" → "Colas des Francs", "LE-BOT" → "Le-Bot"
const particules = new Set(["de", "des", "du", "la", "le", "d'"]);
function casse(nom: string): string {
  if (nom !== nom.toUpperCase()) return nom.trim();
  return nom
    .toLowerCase()
    .split(" ")
    .map((mot, i) =>
      i > 0 && particules.has(mot)
        ? mot
        : mot.replace(/(^|[-'’])(\p{L})/gu, (_, s, l) => s + l.toUpperCase()),
    )
    .join(" ")
    .trim();
}

const villes: Record<string, string> = {
  "Greater Nantes Metropolitan Area": "Nantes Métropole",
  "St-Nazaire": "Saint-Nazaire",
};

type Regle<T> = [T, RegExp];

// Expertises déclarées (export) ou affichées par le cabinet (site, profil LinkedIn).
const reglesExpertises: Regle<Expertise>[] = [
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
const expertisesParSecteur: Record<string, Expertise[]> = {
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

const reglesClienteles: Regle<Clientele>[] = [
  ["Freelances & indépendants", /freelance|ind[ée]pendant|consultant|auto-entrepr|micro-entrepr|entrepreneurs? ind/i],
  ["Créateurs & startups", /cr[ée]ateur|start-?up|innovant|repreneur/i],
  ["TPE, artisans & commerçants", /\bTPE|artisan|commer[çc]ant|garagiste|restaurateur|commerces/i],
  ["PME", /\bPME|dirigeants/i],
  ["ETI & groupes", /\bETI\b|groupe|filiale|LBO|cot[ée]s|[ée]trang[èe]res/i],
  ["Professions libérales", /lib[ée]ra|m[ée]decin|dentiste|pharmac|v[ée]t[ée]rinaire|avocat|param[ée]dica|officine/i],
  ["Associations & ESS", /associati|\bESS\b|coop[ée]rative|SCOP|fondation/i],
  ["Investisseurs immobiliers", /investisseur|LMNP|\bSCI\b|propri[ée]taire|bailleur|fonci[èe]re|promoteur|marchands? de biens/i],
];

const clientelesParSecteur: Record<string, Clientele[]> = {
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

const trouver = <T,>(regles: Regle<T>[], texte: string) => regles.filter(([, re]) => re.test(texte)).map(([v]) => v);
const unique = <T,>(l: T[]) => [...new Set(l)];

// Le texte « clients » contient des notes du classement automatique : on ne garde que la description.
const bruit =
  /secteur|indice|r[ée]seau national|identifiable|lisible|sans dominante|base documentaire|aucun|texte factice|multi-?secteurs|multim[ée]tiers|tous secteurs/i;
function clienteleTexte(t: string): string | null {
  const propre = t
    .replace(/\s*\([^)]*\)/g, "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && !bruit.test(s))
    .join(", ");
  return propre ? propre[0].toUpperCase() + propre.slice(1) : null;
}

// Sites du cabinet et profil LinkedIn du dossier (on s'arrête avant les posts et les likes).
function dossier(n: number): string {
  const f = join(exportDir, "..", "dossiers_v2", `${String(n).padStart(3, "0")}.md`);
  if (!existsSync(f)) return "";
  return readFileSync(f, "utf8").split(/^## \d+ derniers/m)[0];
}

const sql = (v: string | number | null) =>
  v === null || v === "" ? "NULL" : typeof v === "number" ? String(v) : `'${v.replaceAll("'", "''")}'`;

const [entete, ...lignes] = parseCsv(
  readFileSync(join(exportDir, "experts-comptables-44.csv"), "utf8").replace(/^﻿/, ""),
);
const col = (r: string[], nom: string) => (r[entete.indexOf(nom)] ?? "").trim();

mkdirSync(".seed", { recursive: true });
mkdirSync("public/photos", { recursive: true });

const colonnes =
  "id, prenom, nom, titre, ville, cabinet, site_web, effectif, linkedin, photo, specialites, expertises, expertises_deduites, clienteles, typologie_clients, generaliste";

const inserts = lignes.map((r) => {
  const n = Number(col(r, "n"));
  let photo: string | null = null;
  const source = col(r, "photo") && join(exportDir, col(r, "photo"));
  // Moins de 3 Ko : c'est l'avatar LinkedIn par défaut (une lettre sur fond uni), pas une photo.
  if (source && existsSync(source) && statSync(source).size > 3000) {
    photo = `/photos/${basename(source)}`;
    copyFileSync(source, join("public", photo));
  }
  const specialites = [col(r, "tag_1"), col(r, "tag_2"), col(r, "tag_3")].filter(Boolean);
  const typologie = col(r, "typologie_clients");
  const declare = `${col(r, "expertises_metier")} | ${typologie}`;

  const expertises = unique([
    ...trouver(reglesExpertises, declare),
    ...trouver(reglesExpertises, dossier(n)).filter((e) =>
      // Sur les sites, on ne retient que les offres de niche, pas le catalogue généraliste.
      ["Patrimoine & immobilier (LMNP, SCI)", "CIR, CII & innovation", "Holding & structuration de groupe", "Fiscalité internationale & expatriation"].includes(e),
    ),
  ]);
  const deduites = unique(specialites.flatMap((s) => expertisesParSecteur[s] ?? [])).filter(
    (e) => !expertises.includes(e),
  );

  let clienteles = unique([...trouver(reglesClienteles, typologie), ...specialites.flatMap((s) => clientelesParSecteur[s] ?? [])]);
  if (/consolidation|ifrs|commissa/i.test(declare) && !clienteles.includes("ETI & groupes")) clienteles.push("PME");
  if (clienteles.length === 0) clienteles = ["TPE, artisans & commerçants", "PME"];
  clienteles = unique(clienteles).sort(
    (a, b) => Object.keys(CLIENTELES).indexOf(a) - Object.keys(CLIENTELES).indexOf(b),
  );

  const valeurs = [
    n,
    casse(col(r, "prenom")),
    casse(col(r, "nom")),
    col(r, "titre"),
    villes[col(r, "ville")] ?? col(r, "ville"),
    col(r, "cabinet"),
    col(r, "site_web"),
    col(r, "effectif"),
    col(r, "linkedin"),
    photo,
    JSON.stringify(specialites),
    JSON.stringify(expertises),
    JSON.stringify(deduites),
    JSON.stringify(clienteles),
    clienteleTexte(typologie),
    col(r, "generaliste") === "oui" ? 1 : 0,
  ];
  return `INSERT INTO experts (${colonnes}) VALUES (${valeurs.map(sql).join(", ")});`;
});

writeFileSync(".seed/experts.sql", ["DELETE FROM experts;", ...inserts].join("\n") + "\n");
console.log(`${inserts.length} experts → .seed/experts.sql`);
