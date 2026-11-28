#!/usr/bin/env node
// Construit le site à partir du contenu du repo : notes, analyses, interviews, historique git.
// Sortie : site/dist/ (servi par le Worker Cloudflare). Les audios vont dans R2 (voir upload-audio.mjs).

import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const SITE = dirname(fileURLToPath(import.meta.url));
const RACINE = process.env.TCHAO_RACINE || join(SITE, "..");
const DIST = join(SITE, "dist");
const EXT_AUDIO = new Set([".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".webm", ".mp4", ".mov", ".flac"]);

const lire = (p) => readFileSync(join(RACINE, p), "utf8");
const existe = (p) => existsSync(join(RACINE, p));
const lister = (dossier, filtre = () => true) =>
  existe(dossier)
    ? readdirSync(join(RACINE, dossier))
        .filter((f) => !f.startsWith(".") && filtre(f))
        .sort()
    : [];

// ---------- Documents markdown ----------

const SECTIONS = [
  { id: "analyses", titre: "Analyses", fichiers: lister("analyses", (f) => f.endsWith(".md")).map((f) => `analyses/${f}`) },
  { id: "notes", titre: "Notes", fichiers: lister("notes", (f) => f.endsWith(".md")).map((f) => `notes/${f}`) },
  {
    id: "methode",
    titre: "Méthode",
    fichiers: [
      ...lister("methodes", (f) => f.endsWith(".md")).map((f) => `methodes/${f}`),
      ...lister("prompts", (f) => f.endsWith(".md")).map((f) => `prompts/${f}`),
    ].filter(existe),
  },
];

const slug = (chemin) => chemin.replace(/\.md$/, "");
const GUIDE = "interviews/guide-entretien.md";
const routeDoc = (chemin) => (chemin === GUIDE ? "/guide" : `/carnet/${slug(chemin)}`);

function titreDe(md, chemin) {
  const h1 = md.match(/^#\s+(.+)$/m);
  return h1 ? h1[1].trim() : basename(chemin, ".md");
}

function rendreMarkdown(md, chemin) {
  const html = marked.parse(md.replace(/^#\s+.+\n/, ""), { gfm: true });
  // Réécrit les liens relatifs entre fichiers .md vers les routes du site.
  return html.replace(/href="([^"#:]+?)(\.md)?(#[^"]*)?"/g, (tout, cible, md_, ancre = "") => {
    if (/^(https?:|mailto:|\/)/.test(cible)) return tout;
    const absolu = join(dirname(chemin), cible + (md_ || "")).replace(/\\/g, "/");
    if (md_) return `href="${routeDoc(absolu)}${ancre}"`;
    return `href="https://github.com/voila-voila-dev/tchao-comptable/tree/main/${absolu}"`;
  });
}

function modifieLe(chemin) {
  try {
    return execSync(`git log -1 --format=%aI -- "${chemin}"`, { cwd: RACINE }).toString().trim() || null;
  } catch {
    return null;
  }
}

const docs = SECTIONS.flatMap((s) =>
  s.fichiers.map((chemin) => {
    const md = lire(chemin);
    return {
      section: s.id,
      chemin,
      route: routeDoc(chemin),
      titre: titreDe(md, chemin),
      html: rendreMarkdown(md, chemin),
      mots: md.split(/\s+/).length,
      modifie: modifieLe(chemin),
    };
  }),
);

// ---------- Guide d'interview : découpé par section « ## » ----------

function guide() {
  if (!existe(GUIDE)) return null;
  const md = lire(GUIDE).replace(/^#\s+.+\n/, "");
  const [intro, ...blocs] = md.split(/^## /m);
  return {
    intro: rendreMarkdown(intro, GUIDE),
    modifie: modifieLe(GUIDE),
    sections: blocs.map((b) => {
      const [titre, ...reste] = b.split("\n");
      return { titre: titre.trim(), html: rendreMarkdown(reste.join("\n"), GUIDE) };
    }),
  };
}

// ---------- Hypothèses (tableau de analyses/hypotheses.md) ----------

function hypotheses() {
  if (!existe("analyses/hypotheses.md")) return [];
  return lire("analyses/hypotheses.md")
    .split("\n")
    .filter((l) => /^\|\s*H\d+/.test(l))
    .map((l) => {
      const [id, texte, , , statut] = l.split("|").slice(1).map((c) => c.trim());
      const s = (statut || "?").replace("-", "−");
      return {
        id,
        texte,
        statut: s.includes("+") ? "confirme" : s.includes("−") ? "faiblit" : "a-tester",
      };
    });
}

// ---------- Interviews ----------

const hash = (fichier) => createHash("sha256").update(readFileSync(fichier)).digest("hex").slice(0, 12);

function enSecondes(h) {
  const parts = h.split(":").map(Number);
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

function parserTranscription(md) {
  const segments = [];
  for (const ligne of md.split("\n")) {
    const m = ligne.match(/^\*\*(.+?)\*\*\s*\[(\d+:\d{2}(?::\d{2})?)\]\s*:\s*(.*)$/);
    if (m) segments.push({ qui: m[1], t: enSecondes(m[2]), texte: m[3] });
  }
  return segments;
}

function dureeAudio(fichier) {
  try {
    const s = execSync(`ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${fichier}"`).toString().trim();
    return s ? Math.round(Number(s)) : null;
  } catch {
    return null;
  }
}

function premiereLigneProfil(md) {
  const bloc = md.split(/^#+\s*.*profil.*$/im)[1];
  if (!bloc) return null;
  const ligne = bloc
    .split("\n")
    .map((l) => l.replace(/^[-*]\s*/, "").replace(/\*\*/g, "").trim())
    .find((l) => l && !l.startsWith("#"));
  return ligne || null;
}

function citations(md) {
  const bloc = md.split(/^#+\s*.*citations.*$/im)[1];
  if (!bloc) return [];
  return [...bloc.split(/^#+\s/m)[0].matchAll(/[«"“]\s*([^»"”]{12,240})\s*[»"”]/g)].map((m) => m[1].trim());
}

const audios = Object.fromEntries(
  lister("interviews/audio", (f) => EXT_AUDIO.has(extname(f).toLowerCase())).map((f) => [basename(f, extname(f)), f]),
);
const transcriptions = Object.fromEntries(
  lister("interviews/transcriptions", (f) => f.endsWith(".md")).map((f) => [basename(f, ".md"), f]),
);
const syntheses = Object.fromEntries(
  lister("interviews/syntheses", (f) => f.endsWith(".md")).map((f) => [basename(f, ".md"), f]),
);

const uploads = [];
const ids = [...new Set([...Object.keys(audios), ...Object.keys(transcriptions), ...Object.keys(syntheses)])].sort();
const interviews = ids.map((id, i) => {
  const date = id.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? null;
  const it = { id, numero: i + 1, date, route: `/interviews/${id}` };

  if (audios[id]) {
    const fichier = join(RACINE, "interviews/audio", audios[id]);
    const cle = `audio/${id}-${hash(fichier)}${extname(audios[id]).toLowerCase()}`;
    it.audio = `/${cle}`;
    it.duree = dureeAudio(fichier);
    uploads.push({ cle, fichier: relative(RACINE, fichier), taille: statSync(fichier).size });
  }
  if (transcriptions[id]) {
    const segs = parserTranscription(lire(`interviews/transcriptions/${transcriptions[id]}`));
    it.segments = segs;
    if (!it.duree && segs.length) it.duree = segs.at(-1).t + 30;
  }
  if (syntheses[id]) {
    const md = lire(`interviews/syntheses/${syntheses[id]}`);
    it.synthese = rendreMarkdown(md, `interviews/syntheses/${syntheses[id]}`);
    it.profil = premiereLigneProfil(md);
    it.citations = citations(md);
  }
  return it;
});

// ---------- Journal (historique git) ----------

function journal() {
  try {
    return execSync(`git log --format=%H%x1f%aI%x1f%an%x1f%s%x1e`, { cwd: RACINE })
      .toString()
      .split("\x1e")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [sha, date, auteur, message] = l.split("\x1f");
        return { sha: sha.slice(0, 7), date, auteur: auteur.split(" ")[0], message };
      });
  } catch {
    return [];
  }
}

// ---------- Sortie ----------

const contenu = {
  genere: new Date().toISOString(),
  docs,
  sections: SECTIONS.map(({ id, titre }) => ({ id, titre })),
  hypotheses: hypotheses(),
  guide: guide(),
  interviews,
  journal: journal(),
  signauxVides: !existe("analyses/signaux-faibles.md") || /Aucune interview analysée/.test(lire("analyses/signaux-faibles.md")),
};

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(SITE, "public"), DIST, { recursive: true });
writeFileSync(join(DIST, "content.json"), JSON.stringify(contenu));
// Version des fichiers dans index.html, pour que les navigateurs ne gardent pas une ancienne version en cache.
const version = hash(join(DIST, "app.js")) + hash(join(DIST, "style.css")).slice(0, 4);
const index = join(DIST, "index.html");
writeFileSync(index, readFileSync(index, "utf8").replace(/\/(app\.js|style\.css)"/g, `/$1?v=${version}"`));
writeFileSync(join(SITE, ".uploads.json"), JSON.stringify(uploads, null, 2));

console.log(
  `✓ ${docs.length} documents, ${interviews.length} interviews (${uploads.length} audios), ${contenu.journal.length} commits → site/dist`,
);
