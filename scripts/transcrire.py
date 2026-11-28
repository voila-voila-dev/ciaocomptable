#!/usr/bin/env python3
"""Transcrit les interviews audio avec ElevenLabs (Speech-to-Text).

Usage :
    python3 scripts/transcrire.py                 # tous les fichiers de interviews/audio/ pas encore transcrits
    python3 scripts/transcrire.py chemin/vers.m4a # un fichier précis

La clé API est lue dans la variable ELEVENLABS_API_KEY ou dans le fichier .env.
Chaque transcription est écrite dans interviews/transcriptions/<nom>.md,
avec un paragraphe par prise de parole (Personne 1, Personne 2…).
"""

import os
import sys
from pathlib import Path

import requests

RACINE = Path(__file__).resolve().parent.parent
DOSSIER_AUDIO = RACINE / "interviews" / "audio"
DOSSIER_TRANSCRIPTIONS = RACINE / "interviews" / "transcriptions"
EXTENSIONS = {".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".webm", ".mp4", ".mov", ".flac"}
API_URL = "https://api.elevenlabs.io/v1/speech-to-text"
MODELE = os.environ.get("ELEVENLABS_STT_MODEL", "scribe_v1")


def lire_cle() -> str:
    cle = os.environ.get("ELEVENLABS_API_KEY")
    fichier_env = RACINE / ".env"
    if not cle and fichier_env.exists():
        for ligne in fichier_env.read_text().splitlines():
            if ligne.strip().startswith("ELEVENLABS_API_KEY="):
                cle = ligne.split("=", 1)[1].strip().strip('"').strip("'")
    if not cle:
        sys.exit("Clé manquante : ajoute ELEVENLABS_API_KEY=... dans le fichier .env")
    return cle


def horodatage(secondes: float) -> str:
    m, s = divmod(int(secondes), 60)
    return f"{m:02d}:{s:02d}"


def mettre_en_forme(nom: str, resultat: dict) -> str:
    """Regroupe les mots par prise de parole."""
    numeros: dict[str, int] = {}
    blocs: list[tuple[str, float, str]] = []
    for mot in resultat.get("words", []):
        if mot.get("type") == "audio_event":
            texte = f" ({mot['text'].strip('()[]')})"
        else:
            texte = mot.get("text", "")
        locuteur = mot.get("speaker_id") or "speaker_0"
        if blocs and blocs[-1][0] == locuteur:
            blocs[-1] = (locuteur, blocs[-1][1], blocs[-1][2] + texte)
        elif texte.strip():
            blocs.append((locuteur, mot.get("start", 0.0), texte))

    lignes = [f"# Transcription : {nom}", "", f"Langue détectée : {resultat.get('language_code', '?')}", ""]
    if not blocs:
        lignes.append(resultat.get("text", ""))
    for locuteur, debut, texte in blocs:
        numero = numeros.setdefault(locuteur, len(numeros) + 1)
        lignes += [f"**Personne {numero}** [{horodatage(debut)}] : {texte.strip()}", ""]
    return "\n".join(lignes)


def transcrire(fichier: Path, cle: str) -> None:
    sortie = DOSSIER_TRANSCRIPTIONS / f"{fichier.stem}.md"
    print(f"→ {fichier.name} …", flush=True)
    with fichier.open("rb") as f:
        reponse = requests.post(
            API_URL,
            headers={"xi-api-key": cle},
            data={
                "model_id": MODELE,
                "language_code": "fra",
                "diarize": "true",
                "tag_audio_events": "true",
            },
            files={"file": (fichier.name, f)},
            timeout=900,
        )
    if reponse.status_code != 200:
        print(f"  ✗ erreur {reponse.status_code} : {reponse.text[:300]}")
        return
    DOSSIER_TRANSCRIPTIONS.mkdir(parents=True, exist_ok=True)
    sortie.write_text(mettre_en_forme(fichier.name, reponse.json()), encoding="utf-8")
    print(f"  ✓ {sortie.relative_to(RACINE)}")


def main() -> None:
    cle = lire_cle()
    if len(sys.argv) > 1:
        fichiers = [Path(a).resolve() for a in sys.argv[1:]]
    else:
        fichiers = sorted(
            p for p in DOSSIER_AUDIO.glob("*")
            if p.suffix.lower() in EXTENSIONS
            and not (DOSSIER_TRANSCRIPTIONS / f"{p.stem}.md").exists()
        )
    if not fichiers:
        print("Rien à transcrire : dépose les audios dans interviews/audio/.")
    for fichier in fichiers:
        transcrire(fichier, cle)


if __name__ == "__main__":
    main()
