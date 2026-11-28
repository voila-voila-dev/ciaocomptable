# Étiquettes, bulles et pastilles

Les petites pièces qui donnent le côté « fait main » de Ciao : étiquettes inclinées comme des stickers, bulles de dialogue, pastilles de numéro et mot surligné. Toutes leurs tailles sont en `em` : la même classe sert à l'écran et dans une slide 1080 px (on règle juste `font-size` sur le parent).

**Ce que tu fournis** : le texte, une classe de couleur (`c-pistache`, `c-framboise`, `c-abricot`, `c-citron`, `c-lavande`, `c-ciel`, `c-papier`, `c-basilic`) et éventuellement l'inclinaison `t-gauche` / `t-droite`.

- `.cc-tag` : étiquette en Figtree ExtraBold (nom de série, « Spécial freelances »). `.cc-tag.serif` : étiquette en Fraunces pour les listes de points (#1 Trésorerie…).
- `.cc-bulle` : bulle de dialogue `papier` avec pointe à gauche ; `.droite` pour la réponse (pointe à droite). Question = `papier`, réponse = `pistache`.
- `.cc-num` : pastille de numéro, `pistache` par défaut.
- `.cc-mark` : surligne UN mot-clé dans un titre Fraunces (pas plus d'un par titre).

**À faire / à éviter**
- Texte toujours en `sur-couleur` sur les aplats vifs, jamais en blanc.
- 2 éléments inclinés maximum par slide.
- Une couleur = un thème : `abricot` trésorerie, `ciel` statuts, `lavande` mindset, `citron` dates & chiffres, `framboise` vécu et idées reçues.
