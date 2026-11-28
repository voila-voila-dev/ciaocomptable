// Visite le site web de chaque cabinet de .seed/ordre.jsonl : accueil + quelques pages « expertises / clients / secteurs ».
// Usage : bun scripts/crawl-sites.ts [concurrence=16]
// Écrit .seed/sites.jsonl ({ site, titre, description, image, texte }) ; relançable.
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const concurrence = Number(process.argv[2] ?? 16);
const sortie = ".seed/sites.jsonl";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const MAX_TEXTE = 20000;

// Réseaux nationaux : un seul site pour des centaines de bureaux, son contenu ne dit rien du bureau local.
export const RESEAUX = /(^|\.)(bakertilly|fiducial|inextenso|kpmg|ey|pwc|deloitte|mazars|forvismazars|grant-?thornton|bdo|rsm|exco|soregor|cerfrance|groupe-sofinor|axens|keobiz|amarris|ficiaz?|cogep|sofiral|walter-france|segeco|strego|tgs-france|ca-comptabilite|france-defi|cabinet-arc|fidal|ajc|aca-nexia|eurex|novances|wert|acofi)\./i;

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&rsquo;|&#8217;/g, "’").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&eacute;/g, "é").replace(/&egrave;/g, "è").replace(/&agrave;/g, "à").replace(/&ccedil;/g, "ç").replace(/&amp;/g, "&");
const texte = (h: string) =>
  decode(
    h.replace(/<(script|style|noscript|svg|nav|footer|header)[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ").trim();
const meta = (h: string, nom: string) =>
  decode(
    h.match(new RegExp(`<meta[^>]+(?:name|property)=["']${nom}["'][^>]+content=["']([^"']*)`, "i"))?.[1] ??
      h.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${nom}["']`, "i"))?.[1] ??
      "",
  ).trim() || null;

async function page(url: string, ms = 12000): Promise<{ url: string; html: string } | null> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "fr" }, redirect: "follow", signal: AbortSignal.timeout(ms) });
    if (!r.ok || !(r.headers.get("content-type") ?? "").includes("html")) return null;
    return { url: r.url, html: (await r.text()).slice(0, 1_500_000) };
  } catch {
    return null;
  }
}

const EXCLUES = /mention|confidential|cookie|contact|recrut|carriere|travailler|emploi|blog|actualit|news|article|cgv|cgu|plan-du-site|wp-|login|connexion|espace|feed|tag\/|category|page\/\d|\d{4}\/\d{2}|rgpd|legal/i;
// Score : les pages de menu (chemin court) qui parlent d'expertises ou de clients d'abord ; les articles (slugs longs) en dernier.
const score = (u: string, t: string) => {
  const chemin = new URL(u).pathname;
  return (PAGES_UTILES.test(chemin) || PAGES_UTILES.test(t) ? 3 : 0) + (chemin.split('/').filter(Boolean).length <= 1 ? 1 : 0) - (chemin.split('-').length > 6 ? 3 : 0);
};
const PAGES_UTILES = /expertise|cr[eé]er|cr[eé]ation|reprise|transmi|gestion|conseil|fiscal|social|paie|juridique|patrimoine|startup|profession|artisan|commer|association|immobili|metier|m%C3%A9tier|métier|secteur|client|offre|service|accompagn|domaine|specialit|spécialit|mission|competence|compétence|qui-sommes|cabinet|propos/i;

export async function visiter(site: string) {
  const accueil = await page(site);
  if (!accueil) return { site, ok: false };
  const base = new URL(accueil.url);
  const liens = new Map<string, string>();
  for (const m of accueil.html.matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u: URL;
    try { u = new URL(decode(m[1]), base); } catch { continue; }
    if (u.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "") || /\.(pdf|jpe?g|png|zip|docx?)$/i.test(u.pathname)) continue;
    const cle = u.origin + u.pathname;
    if (cle === base.origin + base.pathname || liens.has(cle)) continue;
    if (!EXCLUES.test(u.pathname)) liens.set(cle, texte(m[2]));
  }
  const pages = (await Promise.all([...liens.entries()].sort((a, b) => score(b[0], b[1]) - score(a[0], a[1])).slice(0, 6).map(([u]) => u).map((u) => page(u, 8000)))).filter(Boolean) as { url: string; html: string }[];
  let image = meta(accueil.html, "og:image");
  if (image) try { image = new URL(image, base).href; } catch { image = null; }
  return {
    site,
    url: accueil.url,
    ok: true,
    titre: decode(accueil.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim() || null,
    description: meta(accueil.html, "description") ?? meta(accueil.html, "og:description"),
    image,
    pages: pages.map((p) => p.url),
    texte: [accueil, ...pages].map((p) => texte(p.html).slice(0, 3500)).join("\n").slice(0, MAX_TEXTE),
  };
}

export const normaliserSite = (s: string | null) => {
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//.test(s) ? s : `https://${s}`);
    if (/linkedin|facebook|instagram|twitter|google|pagesjaunes/.test(u.hostname)) return null;
    return u.origin + (u.pathname === "/" ? "" : u.pathname.replace(/\/$/, ""));
  } catch {
    return null;
  }
};

if (import.meta.main) {
  const fait = new Set<string>();
  if (existsSync(sortie)) for (const l of readFileSync(sortie, "utf8").split("\n")) if (l) fait.add(JSON.parse(l).site);
  const sites = new Set<string>();
  const lignes = (f: string) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  // Sites déclarés à l'Ordre, puis ceux devinés par scripts/deviner-sites.ts.
  for (const d of [...lignes(".seed/ordre.jsonl").map((f) => f.site_web), ...lignes(".seed/sites-devines.jsonl").map((d) => d.site)]) {
    const s = normaliserSite(d);
    if (s && !fait.has(s)) sites.add(s);
  }
  const liste = [...sites];
  console.log(`${liste.length} sites à visiter`);
  let i = 0, n = 0;
  await Promise.all(
    Array.from({ length: concurrence }, async () => {
      while (i < liste.length) {
        const s = liste[i++];
        appendFileSync(sortie, JSON.stringify(await visiter(s)) + "\n");
        if (++n % 200 === 0) console.log(`${n}/${liste.length}`);
      }
    }),
  );
  console.log("terminé");
}
