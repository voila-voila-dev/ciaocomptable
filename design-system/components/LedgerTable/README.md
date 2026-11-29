# LedgerTable

Tableau d'écritures au format du Plan comptable général : date, compte, libellé, débit, crédit. Les totaux sont calculés et le pied affiche **Équilibrée** ou l'écart en rouge.

- Numéros de compte, dates et montants en mono tabulaire, montants alignés à droite, sans symbole € dans les colonnes.
- Lignes séparées en pointillés `line-dash`, en-tête sur `surface-1`.
- Sous 600px, le tableau défile horizontalement dans son cadre.

Le consommateur fournit `rows` ; chaque ligne a soit `debit`, soit `credit`.
