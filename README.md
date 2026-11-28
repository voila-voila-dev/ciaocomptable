# Ciao Comptable

Projet du **Startup Weekend Nantes** (novembre 2026).

Ici, on part du problème. On ne commence pas par la solution : on veut d'abord bien comprendre ce qui coince.

## Le problème (première version)

Beaucoup d'indépendants et de petites entreprises paient leur expert-comptable **environ 250 € par mois**, et ont l'impression qu'il ne fait pas grand-chose.

Pourtant, ils n'osent pas s'en passer, parce que :

- ils ne savent pas vraiment **ce que fait le comptable** ;
- ils ont peur de **mal faire** ou d'oublier une obligation (déclarations, TVA, bilan…) ;
- ils n'arrivent pas à juger si le prix payé **correspond au travail fourni**.

On se retrouve donc avec une dépense dont on ne voit pas l'utilité, et la peur de s'en passer.

## Questions à creuser

- Qui vit ce problème le plus fort (freelance, TPE, SCI, e-commerce…) ?
- Que fait concrètement un comptable chaque mois, chaque trimestre, chaque année ?
- Qu'est-ce qui est obligatoire, et qu'est-ce qu'on peut faire soi-même ?
- D'où vient la peur : le contrôle fiscal, les pénalités, le manque de temps ?
- Combien ça coûte vraiment, temps et argent compris ?

## Piste de solution : faire gagner du temps aux comptables

On s'appuie sur [Paperasse](https://github.com/romainsimon/paperasse) (licence MIT), des skills pour agents IA qui connaissent la compta française : écritures PCG, TVA, IS, clôture, FEC, liasse fiscale, facturation électronique 2026. L'idée : l'agent fait le travail répétitif, le comptable vérifie et conseille.

Quatre skills sont copiés dans [`.claude/skills/`](.claude/skills/) (version du 12/11/2026) et se chargent tout seuls dans Claude Code quand la question les concerne :

| Skill | Ce qu'il fait |
|---|---|
| `comptable` | Écritures, TVA, IS, clôture annuelle, FEC, liasse, factures |
| `fiscaliste` | Fiscalité personnelle du dirigeant (IR, PFU, PER…) |
| `controleur-fiscal` | Simule un contrôle fiscal sur les comptes |
| `commissaire-aux-comptes` | Audite les comptes annuels |

## Organisation du repo

| Dossier | Contenu |
|---|---|
| [`notes/`](notes/) | Notes prises pendant le week-end |
| [`methodes/essentiel-du-week-end.md`](methodes/essentiel-du-week-end.md) | **À lire en premier** : l'objectif, les 5 règles et le déroulé du week-end |
| [`methodes/recherche-utilisateur.md`](methodes/recherche-utilisateur.md) | Pour approfondir : Mom Test, Jobs To Be Done, product-market fit… |
| [`analyses/hypotheses.md`](analyses/hypotheses.md) | Nos hypothèses, et ce qui les confirmerait ou les ferait tomber |
| [`interviews/guide-entretien.md`](interviews/guide-entretien.md) | Questions à poser en interview |
| `interviews/audio/` | Enregistrements faits au téléphone (publiés sur le site) |
| `interviews/transcriptions/` | Transcriptions (publiées sur le site) |
| [`interviews/syntheses/`](interviews/syntheses/) | Synthèse anonymisée de chaque interview |
| [`analyses/`](analyses/) | Signaux faibles et thèmes qui ressortent de l'ensemble des interviews |
| [`prompts/signaux-faibles.md`](prompts/signaux-faibles.md) | Grille d'analyse appliquée à chaque interview |
| [`marketing/`](marketing/) | Stratégies d'acquisition, avancées et stats |
| [`design-system/`](design-system/) | Branding Ciao Comptable : logo, couleurs, typo, gabarits Instagram |
| [`site/`](site/) | Le site, déployé sur Cloudflare à chaque push |
| [`scripts/transcrire.py`](scripts/transcrire.py) | Transcription des audios avec ElevenLabs |

## De l'interview aux signaux faibles

1. Enregistrer l'interview au téléphone, après avoir demandé l'accord de la personne.
2. Copier l'audio (AirDrop par exemple) dans `interviews/audio/`.
3. Transcrire : `python3 scripts/transcrire.py`. Il faut une clé ElevenLabs dans un fichier `.env` : `ELEVENLABS_API_KEY=...`.
4. Analyser la transcription avec [la grille](prompts/signaux-faibles.md) : on obtient une synthèse anonymisée dans `interviews/syntheses/`, et `analyses/signaux-faibles.md` est mis à jour.

Tout est public : audios, transcriptions, synthèses, notes et analyses sont publiés sur **[ciao-comptable.voila.dev](https://ciao-comptable.voila.dev)**, reconstruit à chaque push (`site/`, `.github/workflows/site.yml`). Avant d'enregistrer, on prévient la personne que l'interview sera publiée.
