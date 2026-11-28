# Design system Tchao Comptable

Tiré du site [tchao-comptable.voila.dev](https://tchao-comptable.voila.dev) (`site/public/style.css`). À utiliser pour tout ce qui sort de l'équipe : slides du pitch, visuels LinkedIn, landing page, liste d'attente, affiches.

| Fichier | Contenu |
|---|---|
| [`tokens.css`](tokens.css) | Les variables CSS, à importer dans une page web |
| [`tokens.json`](tokens.json) | Les mêmes valeurs pour Figma, Canva ou un autre outil |
| [`index.html`](index.html) | La planche : couleurs, typo et composants rendus avec le vrai CSS du site. À ouvrir dans un navigateur |

## L'esprit

**Une enquête en direct, nocturne et un peu insolente.** Fond noir, une seule couleur vive, de très gros titres, et une voix en italique qui pique.

1. **Noir et citron, rien d'autre.** Le citron est rare : une action, un chiffre clé, un état actif par écran. Le rose sert seulement à dire « ça vacille ».
2. **Le titre en deux temps.** Une affirmation en sans-serif très gras, puis la chute en serif italique, en gris : *« 3 000 € par an. Pour quoi, au juste ? »*
3. **Les chiffres sont des héros.** Énormes, serrés, en chiffres tabulaires.
4. **La méta en mono.** Dates, compteurs, numéros et surtitres sont en JetBrains Mono, en capitales espacées.
5. **Le papier comme preuve.** La lettre de mission (le ticket) est le seul élément clair et chaud : c'est le document qu'on ne lit jamais.
6. **Ça vit.** Pastille qui pulse, bandeau qui défile, lignes qui s'impriment. Tout s'arrête si l'utilisateur a demandé moins d'animations.

## Couleurs

| Token | Valeur | Rôle | Contraste sur `--noir` |
|---|---|---|---|
| `--noir` | `#0B0B0C` | Fond de page | — |
| `--noir-2` | `#141416` | Fond de carte | — |
| `--noir-3` | `#1D1D20` | Survol, badge, code, piste | — |
| `--ligne` | `#2A2A2E` | Bordures, séparateurs | 1,4:1 (décoratif) |
| `--blanc` | `#F4F1EA` | Texte principal, blanc cassé chaud | 17,4:1 |
| `--gris` | `#8D8A84` | Texte secondaire, chute serif des titres | 5,7:1 |
| `--citron` | `#C6FF3D` | Accent unique | 16,7:1 |
| `--rose` | `#FF6B9A` | Ce qui vacille, 2e voix des transcriptions | 7,3:1 |
| `--papier` | `#F6F1E4` | Le ticket | — |

Sur le citron et le rose, le texte est toujours `--noir` (16,7:1 et 7,3:1). Sur le citron, le texte secondaire passe en `--olive` `#3A4A10`.

Teintes secondaires : `--texte-prose` `#D6D2C9` (corps des pages de lecture), `--encre` `#232220` (texte sur papier, 14,1:1), `--encre-douce` `#8A857A` (mentions sur papier, 3,3:1 : à réserver aux petites mentions décoratives), `--meta-clair` `#77736B` (méta sur carte blanche, 4,2:1).

Effets : grain sur toute la page (bruit SVG, opacité 5 %), halo citron en haut à droite du hero (`rgba(198,255,61,.08)`), lueur citron sous le bouton principal au survol, verre dépoli (`blur(14–16px)`) pour la nav et le lecteur audio.

> Le site n'a qu'un thème, sombre (`color-scheme: dark`). Pour un support imprimé, inverser : fond `--papier`, texte `--encre`, accent citron en aplat derrière le texte (comme le total du ticket).

## Typographie

Trois familles Google Fonts :

```html
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
```

| Rôle | Police | Taille | Graisse / style |
|---|---|---|---|
| Titre hero | Inter Tight | `clamp(52px, 8vw, 148px)` | 800, interligne 0,95, approche −0,045em |
| Titre de section (h2) | Inter Tight | `clamp(40px, 7vw, 112px)` | 800, idem |
| Chute du titre | Instrument Serif | même taille | italique 400, `--gris` (ou `--citron` dans le hero) |
| Gros chiffre | Inter Tight | `clamp(64px, 9vw, 140px)` | 900, approche −0,06em, chiffres tabulaires |
| Titre de carte | Inter Tight | 30px | 800, approche −0,03em |
| Citation | Instrument Serif | 26px | italique, sur carte blanche |
| Chapeau | Inter Tight | `clamp(17px, 1.5vw, 21px)` | 400, `--gris`, 36 caractères max |
| Prose | Inter Tight | 18px | 400, interligne 1,7, 72 caractères max |
| Corps | Inter Tight | 17px | 400, interligne 1,55 |
| Surtitre / méta | JetBrains Mono | 12px | 500, capitales, approche 0,08em, `--gris` |
| Badge | JetBrains Mono | 11px | 500, capitales, approche 0,06em |

Le logotype : « **tchao** *comptable* », en minuscules, `tchao` en Inter Tight 800, `comptable` en Instrument Serif italique gris.

## Logo

[`site/public/logo.svg`](../site/public/logo.svg) : une pièce citron frappée d'un € noir penché, avec trois traits de vitesse. La pièce qui file. Au survol, elle avance de 5px avec un léger rebond.

- Toujours sur fond noir ou très sombre.
- Taille mini : 20px. Dans la nav : 28px.
- Ne pas recolorer, ne pas retirer les traits de vitesse.

## Espacement et mise en page

- Gouttière de page : `--marge` = `clamp(20px, 5vw, 72px)`.
- Échelle : 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80px.
- Entre cartes : 16px. Dans une carte : 28px (24 à 32). Du titre à sa grille : 64 à 72px.
- Accueil : des écrans plein cadre (`min-height: 100svh`), séparés d'un filet `--noir-3`.
- Pages intérieures : 1 100px de large max ; carnet : 1 200px avec un sommaire de 220px.
- Grilles de 3 ou 4 colonnes, qui passent à 1 ou 2 colonnes sous 900px.

## Rayons

`999px` pour tout ce qui se clique (boutons, badges, onglets, liens de nav) · `20px` pour les cartes · `12px` pour les lignes de transcription · `10px` pour les liens du sommaire · `6px` pour le code et les barres.

## Mouvement

| Nom | Courbe / durée | Usage |
|---|---|---|
| `monte` | `cubic-bezier(.2,.8,.2,1)`, 0,9s, décalé de 0,08s | Entrée du hero, élément par élément |
| `imprime` | 1,4s | Le ticket se déroule de haut en bas, puis chaque ligne glisse (0,28s d'écart) |
| `flotte` | 7s, en boucle | Le ticket respire |
| `pouls` | 2s, en boucle | Pastille « en direct », étape en cours |
| `defile` | 60s linéaire | Bandeau des 5 règles en bas du hero |
| `clignote` | 1,6s, par pas | Les trous `▮▮` de la phrase de pitch |
| Survol | 0,2s | Carte qui monte de 2 à 4px, bordure qui passe au citron ou au blanc |
| Ressort | `cubic-bezier(.3,1.6,.5,1)`, 0,4s | Le logo qui avance |

`prefers-reduced-motion: reduce` coupe toutes les animations et transitions.

## Composants

Les classes existent déjà dans `site/public/style.css`. On les retrouve rendues dans [`index.html`](index.html).

| Composant | Classe | Notes |
|---|---|---|
| Bouton | `.bouton` | Pilule à bordure `--ligne`, la bordure passe au blanc au survol et le bouton monte de 2px |
| Bouton principal | `.bouton.primaire` | Fond citron, texte noir, lueur au survol. Un seul par écran |
| Surtitre | `.surtitre` | Mono 12px en capitales au-dessus d'un titre, avec `.pastille-live` en option |
| Titre en deux temps | `h1` / `h2` + `.serif` | La chute en `<span class="serif">` |
| Chapeau | `.chapeau` | Phrase d'accroche grise sous le titre |
| Trio | `.trois` | 3 cases séparées par un filet de 1px, numéros `01` en citron |
| Chiffre | `.grille-chiffres a` | Carte `--noir-2` avec un énorme chiffre, le premier en citron |
| Citation | `.citations a` | Carte blanche, citation en serif, source en mono |
| Hypothèse | `.hyp` + `.confirme` / `.faiblit` | Badge gris « À tester », citron « Ça se confirme », rose « Ça vacille » (et texte barré) |
| Frise | `.frise li` + `.fait` / `.encours` | Étapes sur un filet, point plein = fait, point qui pulse = en cours |
| Barre de progression | `.barre i` | 6px, citron, avec `--p` entre 0 et 1 |
| Badge | `.itw-badges i` | Pilule mono 11px sur `--noir-3` |
| Onglets | `.onglets` | Pilule, l'onglet actif est blanc sur noir |
| Lecteur audio | `.lecteur` | Pilule en verre dépoli, bouton lecture rond citron |
| Liste | `.liste-itw` | Lignes séparées par un filet, qui glissent de 12px au survol |
| Carte de navigation | `.cartes-fin a` | Bordure fine, devient entièrement citron au survol |
| Ticket | `.ticket` | Papier chaud, mono, bord inférieur dentelé, total surligné citron |
| Phrase à trous | `.phrase-pitch` + `.trou` | Serif, les données en citron gras, les inconnues `▮▮` clignotent |
| Prose | `.prose` | Liens citron, citations bordées de citron en serif 24px, tableaux en méta mono |

## Ton de voix

Le design va avec une manière d'écrire :

- Phrases courtes, souvent en deux temps : un fait, puis une chute. *« Tout est public. Même nos erreurs. »*
- On tutoie le lecteur dans les guides, on reste factuel sur les chiffres (avec la source).
- Un peu d'autodérision : *« Fait à Nantes avec du café et un peu de mauvaise foi. »*
- Pas de jargon startup, pas de promesse produit : on enquête, on ne vend pas encore.

## À éviter

- Ajouter une troisième couleur vive, ou mettre du citron partout.
- Le serif en romain (droit) : il est toujours en italique.
- Des titres en capitales : seuls la méta et les badges sont en capitales.
- Du blanc pur `#FFFFFF` ou du noir pur `#000000` : on garde les teintes chaudes du système.
- Du texte en `--ligne` ou en `--encre-douce` qui doit être lu : contraste trop faible.
