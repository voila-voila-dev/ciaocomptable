// Croise les fiches de l'Ordre (.seed/ordre.jsonl) et les sites visités (.seed/sites.jsonl),
// classe chaque cabinet (secteurs, expertises, clientèles) et écrit un JSON par département dans public/cabinets/
// (ignoré par git, comme les photos : ce sont des données nominatives).
// Usage : bun scripts/import-cabinets.ts
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { CLIENTELES, type Clientele, EXPERTISES, type Expertise } from "../src/taxonomie";
import { normaliserSite } from "./crawl-sites";
import {
  clientelesParSecteur,
  compterRegles,
  expertisesParSecteur,
  reglesClienteles,
  reglesExpertises,
  reglesSecteurs,
  trouver,
  unique,
} from "./regles";

const lire = (f: string) =>
  existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
const fiches = lire(".seed/ordre.jsonl");
const devines = new Map<number, string>(lire(".seed/sites-devines.jsonl").filter((d) => d.site).map((d) => [d.id, d.site]));
for (const f of fiches) if (!f.site_web && devines.has(f.id)) f.site_web = devines.get(f.id);
const sites = new Map(lire(".seed/sites.jsonl").filter((s) => s.ok).map((s) => [s.site, s]));

// "CABINET DUPONT & ASSOCIES" → "Cabinet Dupont & Associes" ; les sigles courts restent en capitales.
const petits = new Set(["de", "des", "du", "la", "le", "les", "et", "en", "d", "l", "au", "aux", "à"]);
function casse(s: string | null): string {
  if (!s) return "";
  if (s !== s.toUpperCase()) return s.trim();
  return s
    .toLowerCase()
    .split(/(\s+)/)
    .map((mot, i) => {
      if (/^\s+$/.test(mot)) return mot;
      if (i > 0 && petits.has(mot)) return mot;
      if (/^[a-z]{2,4}$/.test(mot) && !/[aeiouy]/.test(mot)) return mot.toUpperCase(); // KPMG, SCP, BDO…
      return mot.replace(/(^|[-'’&./(])(\p{L})/gu, (_, sep, l) => sep + l.toUpperCase());
    })
    .join("")
    .trim();
}

export function departement(cp: string | null): string | null {
  if (!cp || !/^\d{5}$/.test(cp)) return null;
  if (cp.startsWith("97") || cp.startsWith("98")) return cp.slice(0, 3);
  if (cp.startsWith("20")) return Number(cp) < 20200 ? "2A" : "2B";
  return cp.slice(0, 2);
}

// Un même site pour plus de 5 fiches : c'est un réseau, son discours est celui du siège.
const parSite = new Map<string, number>();
for (const f of fiches) {
  const s = normaliserSite(f.site_web);
  if (s) parSite.set(new URL(s).hostname.replace(/^www\./, ""), (parSite.get(new URL(s).hostname.replace(/^www\./, "")) ?? 0) + 1);
}

const PHRASE_CLIENTS =
  /(nous accompagnons|accompagne(?:r|nt)? (?:les|des|plus de)|nos clients sont|notre client[èe]le|nous intervenons aupr[èe]s|nous conseillons|d[ée]di[ée]s? aux|sp[ée]cialis[ée]s? (?:dans|aupr[èe]s))/i;
function phraseClients(texte: string): string | null {
  for (const p of texte.split(/(?<=[.!?])\s+/)) {
    if (p.length < 40 || p.length > 260 || !PHRASE_CLIENTS.test(p)) continue;
    if (/cookie|javascript|navigateur|newsletter/i.test(p)) continue;
    return p.trim();
  }
  return null;
}

// Les plus cités d'abord, au-dessus du seuil, dans la limite de max : un site généraliste cite tout son catalogue.
const garder = <T,>(m: Map<T, number>, seuil: number, max: number) =>
  [...m].filter(([, n]) => n >= seuil).sort((a, b) => b[1] - a[1]).slice(0, max).map(([v]) => v);
const ordre = <T extends string>(l: T[], ref: Record<string, unknown>) =>
  unique(l).sort((a, b) => Object.keys(ref).indexOf(a) - Object.keys(ref).indexOf(b));

const parDep = new Map<string, unknown[]>();
let avecSite = 0, classes = 0;
for (const f of fiches) {
  const dep = departement(f.cp);
  if (!dep || !f.nom) continue;
  const url = normaliserSite(f.site_web);
  const site = url ? sites.get(url) : undefined;
  const hote = url ? new URL(url).hostname.replace(/^www\./, "") : null;
  const reseau = hote ? (parSite.get(hote) ?? 0) > 5 : false;

  const declare = [f.specialites, f.accroche].filter(Boolean).join(" | ");
  const texteSite = site ? [site.titre, site.description, site.texte].filter(Boolean).join("\n") : "";
  // Site d'un réseau : on exige plus de citations pour ne pas donner à chaque bureau tout le catalogue du siège.
  const seuil = reseau ? 5 : 3;

  const secteurs = unique([...trouver(reglesSecteurs, declare), ...garder(compterRegles(reglesSecteurs, texteSite), seuil, 3)]);
  const expertises = ordre(
    [...trouver(reglesExpertises, declare), ...garder(compterRegles(reglesExpertises, texteSite), seuil, 5)] as Expertise[],
    EXPERTISES,
  );
  const deduites = unique(secteurs.flatMap((s) => expertisesParSecteur[s] ?? [])).filter((e) => !expertises.includes(e));
  const clienteles = ordre(
    [
      ...trouver(reglesClienteles, declare),
      ...garder(compterRegles(reglesClienteles, texteSite), seuil - 1, 4),
      ...secteurs.flatMap((s) => clientelesParSecteur[s] ?? []),
    ] as Clientele[],
    CLIENTELES,
  );
  if (site) avecSite++;
  if (expertises.length || secteurs.length || clienteles.length) classes++;

  const experts = (f.experts ?? []).map((e: { nom: string; prenom: string; photo: string | null }) => ({
    nom: casse(e.nom),
    prenom: casse(e.prenom),
    photo: e.photo,
  }));
  const cabinet = {
    id: f.id,
    nom: casse(f.nom),
    accroche: f.accroche,
    description: site?.description && site.description.length > 30 ? site.description : null,
    clients: site && !reseau ? phraseClients(site.texte) : null,
    adresse: casse(f.adresse),
    cp: f.cp,
    ville: casse(f.ville),
    lat: f.lat,
    lon: f.lon,
    telephone: f.telephone,
    logo: f.logo ?? site?.image ?? null,
    photo: experts.find((e: { photo: string | null }) => e.photo)?.photo ?? null,
    site_web: site?.url ?? url,
    linkedin: f.linkedin,
    reseau,
    experts,
    langues: f.langues?.filter((l: string) => l !== "Français") ?? [],
    secteurs,
    expertises,
    expertises_deduites: deduites,
    clienteles,
    fiche_ordre: f.url,
  };
  if (!parDep.has(dep)) parDep.set(dep, []);
  parDep.get(dep)!.push(cabinet);
}

rmSync("public/cabinets", { recursive: true, force: true });
mkdirSync("public/cabinets", { recursive: true });
const index: Record<string, number> = {};
for (const [dep, liste] of [...parDep].sort()) {
  index[dep] = liste.length;
  writeFileSync(`public/cabinets/${dep}.json`, JSON.stringify(liste));
}
writeFileSync("public/cabinets/index.json", JSON.stringify(index));
console.log(`${fiches.length} fiches, ${Object.values(index).reduce((a, b) => a + b, 0)} cabinets dans ${parDep.size} départements, ${avecSite} sites lus, ${classes} classés`);
