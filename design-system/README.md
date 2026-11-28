# Ciao comptable — design system

Direction artistique du média Instagram **Ciao comptable** : logo, couleurs, typographie, gabarits de carrousels, posts, reels et stories.

**Tout voir d'un coup : ouvre [`index.html`](index.html) dans un navigateur.**

## Contenu du dossier

| Chemin | Contenu |
| --- | --- |
| `index.html` | La page récapitulative de tous les modèles (autonome, polices incluses) |
| `tokens.json` | Les tokens : couleurs (thèmes jour/nuit), typo, espacements, rayons, ombre, inclinaisons |
| `tokens.css` | Les mêmes tokens en variables CSS + `@font-face` |
| `fonts/` | Fraunces (600, 600 italique, 700) et Figtree (400, 500, 700, 800), licence SIL OFL |
| `assets/logos/` | Logo horizontal, inversé, mono, empilé, avatar Instagram, sticker « ciao ! » (SVG vectorisés) |
| `assets/icones/` | 10 icônes au trait, 24 px, `currentColor` |
| `components/bundle.css` | Les classes `cc-*` des gabarits (slides au format réel 1080 × 1350 / 1080 × 1920) |
| `components/<Modèle>/preview.html` | Chaque modèle, ouvrable seul dans un navigateur |
| `components/<Modèle>/README.md` | Règles d'usage du modèle |

## Modèles

- Marque : `Logo`, `Etiquettes`
- Couvertures de carrousel : `CouverturePortrait` (A), `CouverturePapier` (B), `CouvertureBloc` (C)
- Slides intérieures : `SlideDialogue`, `SlideConseil`, `SlideChiffre`, `SlideComparatif`, `SlideChecklist`, `SlideTemoignage`, `SlideFin`
- Exemples : `AvantApres`, `CarrouselExemple`
- Autres formats : `PostIdeeRecue`, `CouvertureReel`, `Story`, `GrilleProfil`
- `Cover` : bannière de présentation de la marque

Les personnages illustrés marquent l'emplacement des photos : à remplacer par de vraies photos.

---

# Charte

Ciao comptable est un média Instagram sur l'entrepreneuriat et la comptabilité pour les indépendant·es, freelances et créateur·rices d'entreprise. Sa promesse tient dans son nom : on dit bonjour avant de parler chiffres. La marque est **chaleureuse, colorée et humaine** : de vraies personnes, des couleurs franches, une typo éditoriale, et des slides pleines de matière.

## Voix et contenu

- **Tutoiement**, toujours : « ta compta », « tes factures ». Sur toutes les surfaces (posts, stories, bio, newsletter).
- **Phrases courtes, zéro jargon non expliqué.** Un terme technique (CFE, TVA, BNC) est expliqué en une phrase la première fois qu'il apparaît dans un carrousel.
- **On parle du vécu avant la règle** : « Tu as déjà entendu… », « On te l'a sûrement dit… », puis la réponse pratique.
- **Écriture inclusive au point médian, avec parcimonie** : « indépendant·e », « un·e ami·e ». Jamais plus de deux par slide.
- **Casse** : titres en phrase (majuscule au premier mot seulement). Noms de série en capitales dans l'en-tête de slide uniquement (`ecran-label`, `.cc-serie`).
- **Typographie française** : espace insécable avant `: ; ? !`, guillemets « », chiffres « 2 000 € », « 25 % ».
- **Emoji** : uniquement dans les légendes Instagram (1 à 3, en début de ligne pour structurer). Jamais dans les visuels : on utilise les icônes de la marque.
- **Chiffres et règles** : toujours sourcés (service-public.fr, urssaf.fr, impots.gouv.fr, textes de loi) et revérifiés à la date de publication. Source en `ig-mention` en bas de slide.

Exemples de ton :
- « Mets 25 % de côté à chaque paiement. »
- « Tu peux bien me faire un petit prix, non ? » → « Ton expertise a une valeur. Ton tarif aussi. »
- Signature de fin : « Ce post t'a aidé ? »

## Couleurs

- `pistache` est LA couleur de la marque : bulle du logo, gros chiffres, surlignage du mot-clé, fonds de couverture « bloc ». Au moins un élément `pistache` par visuel.
- `creme` est le fond par défaut (jamais de blanc pur en fond de slide) ; `papier` (blanc) est réservé aux cartes et bulles posées dessus.
- `basilic` (vert profond) porte la slide de fin, l'avatar et le texte d'accent.
- Les accents vifs codent les séries : `abricot` Trésorerie & argent, `ciel` Statuts & juridique, `lavande` Mindset & vie d'indé, `citron` Chiffres clés & calendrier, `framboise` Vécu, phrases entendues et idées reçues. Chaque série a sa teinte claire (`-clair`) pour le fond des slides intérieures.
- **Texte sur un aplat vif : toujours `sur-couleur`** (vert presque noir), jamais du blanc. Texte sur `basilic` : `sur-basilic`. Sur photo : crème sur dégradé sombre.
- Maximum 4 couleurs vives par slide (fond compris).
- Thème `nuit` : pour les stories du soir et le mode sombre web. Les aplats vifs gardent leur valeur ; `basilic` s'éclaircit et prend un texte foncé.

## Typographie

- **Fraunces** (serif à empattements doux, graisses 600/700) pour tout ce qui se lit en premier : titres, citations, gros chiffres, mot « ciao ».
- **Figtree** (sans-serif ronde, 400 à 800) pour l'explication, les étiquettes et l'interface.
- Formats Instagram : styles `ig-*`, pensés pour un canevas 1080 px de large. `ig-corps` ne descend jamais sous 32 px (lisibilité sur téléphone).
- Écran (site, newsletter, documents) : styles `ecran-*`.
- Un seul mot surligné (`.cc-mark`) par titre, jamais deux.

## Mise en page Instagram

- Formats : carrousel et post **1080 × 1350 (4:5)** ; story et reel **1080 × 1920**. Pour les reels, tout le texte tient dans la zone centrale 1080 × 1350, la seule visible dans la grille.
- Marges : `marge-slide` (88 px) tout autour.
- **Trois couvertures au choix**, à alterner dans la grille : A « Portrait » (photo pleine page), B « Papier » (titre éditorial + photo ronde), C « Bloc couleur » (aplat + sommaire en étiquettes).
- **Règles anti-slide vide** (voir le composant AvantApres) :
  1. Chaque slide intérieure garde l'en-tête (logo, série, compteur) et le pied (progression, @ciao.comptable, flèche).
  2. Le texte principal est mis en scène (bulle, bloc de couleur, carte), jamais posé nu sur le fond.
  3. Chaque slide a un deuxième niveau de matière : exemple chiffré, pastilles, cartes, mini-capture d'appli.
  4. Fond = teinte claire de la série, pas de blanc.
  5. Le contenu occupe au moins 70 % de la hauteur utile.
- Structure d'un carrousel : couverture → 4 à 5 slides intérieures (Dialogue, Conseil, Chiffre, Comparatif, Checklist, Témoignage) → slide de fin `basilic`, toujours identique.
- Inclinaison : étiquettes et bulles inclinées avec `tilt-gauche` / `tilt-droite`, 2 éléments inclinés maximum par slide.
- Coins : `rayon-l` pour cartes et cadres photo, `rayon-bulle` pour les bulles, `rayon-rond` pour pastilles et avatars. Une seule ombre, `ombre-carte`, pour les éléments posés sur photo ou aplat.
- Grille de profil : alterner photo / aplat / texte ; jamais deux aplats de même couleur côte à côte.

## Photographie

L'humain est au centre. Les personnages illustrés des aperçus marquent l'emplacement des photos : ils sont à remplacer par de vraies photos.

- De vraies personnes de la communauté (avec leur accord écrit), au travail : bureau à la maison, café, atelier, coworking.
- Lumière naturelle, intérieurs colorés (murs peints, plantes, affiches) qui font écho à la palette.
- Regard caméra ou geste en cours ; jamais de poignée de main, de calculatrice tenue face caméra, ni de banque d'images génériques.
- Diversité d'âges, d'origines, de métiers (artisan·e, consultant·e, créatif·ve, commerçant·e).
- Cadrage vertical, sujet dans le tiers haut pour laisser la place au titre.

## Logo

Bulle `pistache` « ciao » en Fraunces + « comptable » en Figtree ExtraBold. Versions dans le groupe Logos (horizontal, inversé, empilé, mono, avatar, sticker). Dans les slides, utiliser le logo CSS `.cc-logo`. Ne jamais recolorer la bulle, ni placer « comptable » dedans.

## Iconographie

Icônes maison au trait (groupe Icônes) : grille 24 px, trait 2 px, extrémités arrondies, une seule encre en `currentColor`. Dans les slides, elles sont posées dans une pastille de couleur (`rayon-s` à `rayon-m`) et prennent la couleur `sur-couleur`. Pas d'emoji dans les visuels.

## Utiliser ce système

Les gabarits sont des aperçus HTML statiques qui reposent sur `components/bundle.css` (classes `cc-*`) et sur les tokens. Pour produire un visuel : partir du composant le plus proche, garder la structure, changer le texte, la photo et la couleur de série. Exporter à 1080 px de large.
