# Button

Un seul bouton **primary** (jaune surligneur) par vue : l'action pour laquelle la page existe. Le reste est **secondary** ; **ghost** sert aux actions de retrait (Annuler, Fermer).

- Libellé : un verbe à l'infinitif, en casse de phrase, avec l'objet quand il précise (« Rapprocher 12 opérations », pas « OK »).
- Au survol, le bouton prend ses coins en équerre (`line-cta`) et un fond hachuré : c'est la signature de la marque, ne l'appliquez pas ailleurs qu'aux actions.
- `kbd` affiche un raccourci en mono (« ⌘K »).
- Désactivé : expliquez pourquoi à côté (« Clôture possible après rapprochement »).

Le consommateur fournit le libellé et le gestionnaire `onClick`.
