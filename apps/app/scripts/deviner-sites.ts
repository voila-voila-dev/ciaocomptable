// Pour les cabinets sans site déclaré à l'Ordre : devine le domaine à partir du nom, puis le vérifie
// (la page doit parler de comptabilité ET citer la ville ou le code postal du cabinet).
// Usage : bun scripts/deviner-sites.ts [limite] [concurrence=24]
// Écrit .seed/sites-devines.jsonl ({ id, site }) ; relançable.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { resolve4 } from "node:dns/promises";

const limite = Number(process.argv[2] ?? Infinity);
const concurrence = Number(process.argv[3] ?? 24);
const sortie = ".seed/sites-devines.jsonl";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

const FORMES = /\b(sarl|sas|sasu|eurl|sa|scp|selarl|selas|selafa|sel|snc|sci|societe|soc|ste|cabinet|expertise comptable|experts? comptables?|expert-comptable|et associes|& associes|associes|conseil|conseils|audit|groupe|france)\b/g;
const sansAccents = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function candidats(nom: string): string[] {
  const brut = sansAccents(nom).replace(/[^a-z0-9& -]/g, " ").replace(/\s+/g, " ").trim();
  const coeur = brut.replace(FORMES, " ").replace(/&/g, " ").replace(/\s+/g, " ").trim();
  const bases = new Set<string>();
  for (const b of [coeur, brut.replace(/&/g, " ").replace(/\s+/g, " ").trim()]) {
    if (b.length < 3) continue;
    bases.add(b.replace(/ /g, ""));
    bases.add(b.replace(/ /g, "-"));
  }
  const domaines: string[] = [];
  for (const b of bases) {
    if (b.length < 4 || b.length > 40) continue;
    domaines.push(`${b}.fr`, `${b}.com`, `cabinet-${b}.fr`, `${b}-expertise.fr`, `${b}-expert-comptable.fr`, `${b}-conseil.fr`);
  }
  return [...new Set(domaines)];
}

async function verifier(domaine: string, cp: string, ville: string): Promise<string | null> {
  try {
    await resolve4(domaine);
  } catch {
    return null;
  }
  try {
    const r = await fetch(`https://${domaine}`, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const html = sansAccents((await r.text()).slice(0, 600_000));
    if (!/comptab/.test(html)) return null;
    const v = sansAccents(ville).replace(/[^a-z]/g, "");
    const texte = html.replace(/[^a-z0-9]/g, "");
    if (!html.includes(cp) && !(v.length > 3 && texte.includes(v))) return null;
    if (/domaine.{0,20}(a vendre|est a vendre|parked)|this domain|buy this domain/.test(html)) return null;
    return new URL(r.url).origin;
  } catch {
    return null;
  }
}

if (import.meta.main) {
  const fait = new Set<number>();
  if (existsSync(sortie)) for (const l of readFileSync(sortie, "utf8").split("\n")) if (l) fait.add(JSON.parse(l).id);
  const fiches = readFileSync(".seed/ordre.jsonl", "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))
    .filter((f) => !f.site_web && f.nom && f.cp && !fait.has(f.id)).slice(0, limite);
  console.log(`${fiches.length} cabinets à chercher`);
  let i = 0, n = 0, trouves = 0;
  await Promise.all(
    Array.from({ length: concurrence }, async () => {
      while (i < fiches.length) {
        const f = fiches[i++];
        let site: string | null = null;
        for (const d of candidats(f.nom)) if ((site = await verifier(d, f.cp, f.ville ?? ""))) break;
        if (site) trouves++;
        appendFileSync(sortie, JSON.stringify({ id: f.id, site }) + "\n");
        if (++n % 250 === 0) console.log(`${n}/${fiches.length} — ${trouves} trouvés`);
      }
    }),
  );
  console.log(`terminé : ${trouves}/${n} trouvés`);
}
