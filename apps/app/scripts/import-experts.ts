// Transforme l'export (CSV + photos) en seed SQL pour D1.
// Usage : bun scripts/import-experts.ts <dossier export>
// Écrit .seed/experts.sql et copie les photos dans public/photos (les deux sont ignorés par git).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { CLIENTELES, type Clientele } from "../src/taxonomie";
import { clientelesParSecteur, expertisesParSecteur, reglesClienteles, reglesExpertises, trouver, unique } from "./regles";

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

// Corrections relevées à la main (nom inversé, typologie lue sur LinkedIn…), par numéro d'expert.
const fichierCorrections = ".seed/corrections.json";
const corrections: Record<number, Record<string, string>> = existsSync(fichierCorrections)
  ? JSON.parse(readFileSync(fichierCorrections, "utf8"))
  : {};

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
  // Photos récupérées à la main sur LinkedIn pour les profils que l'export n'a pas couverts.
  const complement = join(".seed/photos", `${String(n).padStart(3, "0")}.jpg`);
  if (!photo && existsSync(complement)) {
    photo = `/photos/${String(n).padStart(3, "0")}-complement.jpg`;
    copyFileSync(complement, join("public", photo));
  }
  const corrige = (champ: string) => corrections[n]?.[champ] ?? col(r, champ);
  const specialites = [col(r, "tag_1"), col(r, "tag_2"), col(r, "tag_3")].filter(Boolean);
  const typologie = corrige("typologie_clients");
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
    casse(corrige("prenom")),
    casse(corrige("nom")),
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
