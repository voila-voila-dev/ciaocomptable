#!/usr/bin/env node
// Envoie dans R2 les audios qui n'y sont pas encore (le nom de fichier contient un hash du contenu).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = dirname(fileURLToPath(import.meta.url));
const BUCKET = "tchao-comptable-audio";
const URL_SITE = process.env.SITE_URL || "https://tchao-comptable.voila.dev";
const TYPES = { ".m4a": "audio/mp4", ".mp4": "audio/mp4", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".aac": "audio/aac", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".webm": "audio/webm", ".flac": "audio/flac", ".mov": "video/quicktime" };

const uploads = JSON.parse(readFileSync(join(SITE, ".uploads.json"), "utf8"));

for (const { cle, fichier, taille } of uploads) {
  const deja = await fetch(`${URL_SITE}/${cle}`, { method: "HEAD" }).then((r) => r.ok).catch(() => false);
  if (deja) {
    console.log(`= ${cle}`);
    continue;
  }
  console.log(`↑ ${cle} (${(taille / 1e6).toFixed(1)} Mo)`);
  const ext = cle.slice(cle.lastIndexOf("."));
  execFileSync(
    "npx",
    ["wrangler", "r2", "object", "put", `${BUCKET}/${cle}`, "--file", join(SITE, "..", fichier), "--content-type", TYPES[ext] || "application/octet-stream", "--remote"],
    { stdio: "inherit", cwd: SITE },
  );
}
