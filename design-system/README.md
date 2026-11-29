# Hello Comptable

La comptabilité claire, ligne par ligne. Hello Comptable aide les indépendants et les TPE à tenir leurs comptes : rapprochement bancaire, justificatifs, TVA, clôture.

Ce design system reprend l'esprit de la charte de Langfuse (relevée sur langfuse.com le 29/11/2026) : fond blanc cassé chaud, structure visible faite de lignes fines, coins en équerre, jaune surligneur pour l'action, titres en serif, chiffres en mono. Il l'adapte à un produit comptable français. Ce n'est pas une copie : noms, logo, police display et composants sont propres à Hello Comptable.

## Principes

1. **La structure se voit.** On sépare par des lignes (`line-structure`, `line-dash`), jamais par des ombres. La page est un cadre : un conteneur de 1520px maximum bordé à gauche et à droite par une ligne `line-structure`.
2. **Le jaune, c'est l'action.** `cta` ne sert qu'au bouton principal, aux étiquettes « Nouveau » et au surlignage d'un mot dans un titre. Une seule fois par vue.
3. **Les chiffres sont des données, pas de la décoration.** Montants, comptes et dates en mono tabulaire, alignés à droite, au format français.
4. **Presque carré.** Rayon de 2px pour les contrôles, 4px pour les cartes. Pas de pilules, pas de grands arrondis.
5. **Calme.** Peu de couleur, beaucoup de gris chauds. La couleur sémantique (vert, rouge, ambre) n'apparaît que pour un état.

## Voix et ton

On parle comme un bon comptable qui explique : précis, simple, sans jargon inutile. Vouvoiement. Phrases courtes, à la voix active. On nomme les choses comme l'utilisateur les connaît (« facture », « relevé », « TVA à payer »), et on garde les termes exacts quand ils comptent (« CA3 », « 445660 », « FEC »).

| Au lieu de | Écrire |
| --- | --- |
| Erreur de validation | Un numéro de compte ne contient que des chiffres (ex. 606100). |
| Synchronisation effectuée avec succès ! | 12 opérations importées. |
| Optimisez votre gestion financière | Vos comptes, enfin lisibles. |
| Soumettre | Déposer la déclaration |

- Boutons : verbe à l'infinitif + objet (« Rapprocher 12 opérations »).
- Titres : casse de phrase, pas de point sauf pour une promesse marketing.
- Pas d'emoji, pas de point d'exclamation dans l'application.

## Couleurs

Deux thèmes, Clair et Sombre, avec les mêmes noms de tokens.

- **Surfaces** : `surface-bg` (fond), `surface-1` (navigation, en-têtes), `surface-2` (survol), `surface-raised` (cartes).
- **Encre** : `ink` pour les titres et montants, `ink-secondary` pour le texte courant, `ink-tertiary` pour les métadonnées et étiquettes mono. `ink-disabled` jamais pour du texte à lire.
- **Lignes** : `line-structure` (cadres, bordures), `line-cta` (boutons, équerres), `line-dash` (pointillés).
- **Action** : `cta` / `cta-hover`, texte `ink` dessus. `marker` pour le surlignage des titres.
- **Identité** : `brand-yellow` et `brand-ink` sont fixes dans les deux thèmes (logo, couverture, visuels).
- **États** : `positive`, `negative`, `warning`, chacun avec sa version `-soft` pour les fonds. Un montant négatif porte toujours le signe − en plus de la couleur.
- **Code** : `code-surface`, `code-ink`, `code-blue`, `code-orange`, `code-pink` pour les exemples d'API et les exports FEC.

Tous les textes respectent 4,5:1 sur leurs fonds prévus, dans les deux thèmes.

## Typographie

| Rôle | Famille | Usage |
| --- | --- | --- |
| Display | Newsreader 500 (Google Fonts) | Titres `display-xl`, `display-l`, `heading-1`, `heading-2`, grandes valeurs de Stat |
| Texte | Inter 400–500 | Texte courant, boutons, champs |
| Mono | Geist Mono 400–500 | Sur-titres en capitales, étiquettes, montants, numéros de compte, dates |

Langfuse utilise F37 Analog, une fonte commerciale ; Newsreader la remplace ici. Si Hello Comptable achète une licence, ajoutez les fichiers dans `fonts/` et placez la famille en tête de `display`.

- Titre d'accueil 68px (44px sur mobile), interlignage 1,05, approche −0,02em.
- Texte courant 15px / 1,5, approche −0,075px. Lignes de 65 caractères au plus.
- Sur-titre (`eyebrow`) : Geist Mono 11px, capitales, +0,06em, `ink-tertiary`.

## Chiffres et montants

- Format : `18 420,35 €`. Espace fine insécable pour les milliers, virgule décimale, espace insécable avant €. `HelloComptable.formatAmount()` le fait pour vous.
- Négatif : `−1 250,50 €` avec le vrai signe moins (U+2212), en `negative`.
- Dans un tableau : mono tabulaire, aligné à droite, sans symbole € dans les colonnes (il est dans l'en-tête ou le titre).
- Dates : `04/11/2026`. Comptes PCG sur 6 chiffres : `606100`, `445660`, `401000`, `512000`.

## Espacement et grille

Grille de 4px. Tokens `space-1` (4) à `space-24` (96). Padding de carte `space-6`, écart entre cartes `space-8`, entre sections `space-12` dans l'application et `space-24` sur le site. Gouttière mobile `space-4`.

## Formes et motifs

- **Coins en équerre** : quatre angles de 8px en `line-cta` autour d'un élément (`.hc-corners`). Au survol des boutons, et sur la carte mise en avant. C'est la signature visuelle.
- **Hachures** : fond rayé à 315° (`.hc-stripes`) au survol des boutons ou pour une zone vide.
- **Pointillés** : `1px dashed line-dash` entre les lignes d'écritures et au-dessus des pieds de carte.
- **Ombres** : seulement `shadow-button` (boutons secondaires) et `shadow-menu` (menus).

## Iconographie

Icônes [Lucide](https://lucide.dev), trait 1,5px, 15–16px dans l'interface, couleur `ink-tertiary` (`ink` au survol). Jamais d'icône seule sans libellé ou infobulle. Pas d'illustrations à personnages.

## Logo

Voir le groupe d'assets **Logos**. Le symbole est une proposition de départ (carré jaune, deux barres égales pour « débit = crédit », coins en équerre). Le logotype s'écrit en Newsreader 500.

## Composants

Button, Tag, Card, Field, Stat, LedgerTable, Headline. Chacun a ses règles dans sa fiche. Espace de noms : `window.HelloComptable` (React 18).

## Ce qu'on ne fait pas

- Pas de dégradés, pas de verre dépoli, pas de grandes ombres.
- Pas de jaune pour décorer : le jaune signale l'action.
- Pas de bordure colorée à gauche des cartes.
- Pas de montant sans signe ni format français.

## Contenu du dossier

| Chemin | Contenu |
| --- | --- |
| `tokens.json` | Les tokens : couleurs (thèmes clair et sombre), typographie, espacements, rayons, ombres |
| `tokens.css` | Les mêmes tokens en variables CSS, générés depuis `tokens.json` |
| `components/bundle.css` | Les classes `hc-*` des composants |
| `components/bundle.js` | Les composants React 18 (`window.HelloComptable`) et `formatAmount()` |
| `components/index.d.ts` | Les types des composants |
| `components/<Composant>/README.md` | Les règles d'usage de chaque composant |
| `assets/logos/hc-mark.svg` | Le symbole |
