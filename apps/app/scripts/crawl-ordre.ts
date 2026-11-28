// Parcourt les fiches publiques de l'annuaire de l'Ordre (annuaire.experts-comptables.org/expert-comptable/<id>).
// Usage : bun scripts/crawl-ordre.ts [idMax=42000] [concurrence=6]
// Écrit .seed/ordre.jsonl (une fiche par ligne) ; relançable, les id déjà vus sont sautés.
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const BASE = "https://annuaire.experts-comptables.org";
const idMax = Number(process.argv[2] ?? 42000);
const concurrence = Number(process.argv[3] ?? 6);
const sortie = ".seed/ordre.jsonl";
const vus = new Set<number>();
if (existsSync(sortie))
  for (const l of readFileSync(sortie, "utf8").split("\n")) if (l) vus.add(JSON.parse(l).id);

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&laquo;/g, "«").replace(/&raquo;/g, "»").replace(/&amp;/g, "&");
const texte = (h: string) => decode(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

export function analyser(id: number, url: string, html: string) {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
    .find((j) => j && j.address);
  const desc = decode(html.match(/name="description"\s+content="([^"]*)"/)?.[1] ?? "");
  // Liste fermée de l'Ordre, mais certains libellés contiennent des virgules : on garde le texte brut.
  const specialites = desc.match(/spécialisé en (.*?)\.?$/s)?.[1].trim() ?? null;
  const corps = html.slice(html.indexOf("Retour à la recherche"));
  const fin = corps.indexOf("Informations pratiques");
  const zone = fin > 0 ? corps.slice(0, fin) : corps;

  // Experts membres : <div class="p-block"><img class="avatar"?> <span>NOM</span> <span>Prénom</span></div>.
  const experts = [...zone.matchAll(/class="d-flex p-block">([\s\S]*?)<\/div>\s*<\/div>/g)].map((m) => {
    const [nom, prenom] = [...m[1].matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map((s) => decode(s[1]).trim());
    const photo = m[1].match(/src="(\/upload\/accountant\/[^"]+)"/)?.[1];
    return { nom, prenom: prenom ?? "", photo: photo ? BASE + photo : null };
  }).filter((e) => e.nom);
  const liens = Object.fromEntries(
    [...zone.matchAll(/href="([^"]+)"[^>]*\s+data-firm-link="([^"]+)"/g)].map((m) => [m[2].toLowerCase(), decode(m[1])]),
  );
  const langues = zone.split(/Langues parl[ée]es/).at(-1)?.split(/Contacter/)[0];
  const accroche = texte(decode(zone).match(/«([^»]*)»/)?.[1] ?? "") || null;
  const logo = html.match(/src="(\/upload\/accounting_firm\/[^"]+)"/)?.[1];
  return {
    id,
    url,
    nom: ld?.name ? decode(ld.name) : null,
    accroche,
    adresse: ld?.address?.streetAddress ?? null,
    cp: ld?.address?.postalCode ?? null,
    ville: ld?.address?.addressLocality ?? null,
    lat: ld?.geo?.latitude ?? null,
    lon: ld?.geo?.longitude ?? null,
    telephone: ld?.telephone ?? null,
    logo: logo ? BASE + logo : null,
    site_web: liens["site web"] ?? null,
    linkedin: liens.linkedin ?? null,
    specialites,
    experts,
    langues: langues ? texte(langues).split(/,\s*/).filter(Boolean) : [],
  };
}

async function recuperer(id: number) {
  for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch(`${BASE}/expert-comptable/${id}-a`, { headers: { "User-Agent": "Mozilla/5.0 (annuaire-ciaocomptable)" } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(String(r.status));
      return analyser(id, r.url, await r.text());
    } catch {
      await new Promise((r) => setTimeout(r, 2000 * (essai + 1)));
    }
  }
  console.error(`échec ${id}`);
  return null;
}

if (import.meta.main) {
  const ids = Array.from({ length: idMax }, (_, i) => i + 1).filter((i) => !vus.has(i));
  let i = 0, trouves = 0;
  await Promise.all(
    Array.from({ length: concurrence }, async () => {
      while (i < ids.length) {
        const id = ids[i++];
        const fiche = await recuperer(id);
        if (fiche) appendFileSync(sortie, JSON.stringify(fiche) + "\n"), trouves++;
        if (id % 500 === 0) console.log(`${id}/${idMax} — ${trouves} fiches`);
      }
    }),
  );
  console.log(`terminé : ${trouves} nouvelles fiches`);
}
