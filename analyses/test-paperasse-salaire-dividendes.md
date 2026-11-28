# Test Paperasse : « salaire ou dividendes ? »

On a testé le skill `comptable` de [Paperasse](https://github.com/romainsimon/paperasse) sur une vraie question tirée d'une interview. Le gérant de la boutique de thé (`interviews/transcriptions/2026-11-28-boutique-the.md`) paie 200 € HT par mois. Il n'a jamais eu de réponse de son comptable sur cette question : « Est-ce que c'est plus intéressant de me verser des dividendes à la fin de l'année plutôt qu'un salaire ? »

Le but : voir si un comptable peut, en quelques minutes, envoyer une vraie réponse à ce client.

## La note qu'un comptable pourrait envoyer

> **Hypothèses à confirmer avec vous** : vous êtes seul associé, la société est à l'impôt sur les sociétés, elle dégage 40 000 € de bénéfice avant votre rémunération, vous êtes célibataire, sans autre revenu.

**Si vous êtes en SAS (président assimilé salarié)**

| | Tout en salaire | Tout en dividendes |
|---|---|---|
| Impôt sur les sociétés | 0 € (le salaire est une charge) | 6 000 € (15 % jusqu'à 42 500 €) |
| Cotisations sociales | environ 17 500 € | 0 € |
| Flat tax sur dividendes (31,4 % en 2026) | – | 10 676 € |
| Impôt sur le revenu | environ 1 000 € | inclus dans la flat tax |
| **Ce qui vous reste** | **environ 21 500 €** | **environ 23 300 €** |
| Retraite, maladie, prévoyance | oui | **rien** |

Les dividendes rapportent un peu plus, mais ne vous ouvrent aucun droit social. Le plus courant : un petit salaire pour valider vos trimestres de retraite, puis le reste en dividendes.

**Si vous êtes en SARL (gérant majoritaire, travailleur non salarié)**

Les cotisations sont plus faibles sur la rémunération (environ 40 à 45 % du net au lieu d'environ 80 %). En revanche, les dividendes qui dépassent 10 % du capital et du compte courant subissent ces mêmes cotisations. Avec un petit capital, presque tous les dividendes sont donc taxés comme un salaire, sans avantage. **En SARL, la rémunération est en général la meilleure option.** Il vous resterait environ 26 500 €.

**Prochaine étape** : on fait le calcul exact avec votre bénéfice réel, votre situation familiale et vos objectifs de retraite.

## Ce qu'on en retient

- **Ça marche pour préparer le terrain.** Le skill a donné la structure, les règles clés (déductibilité, flat tax 2026 à 31,4 %, piège des dividendes en SARL) et l'impôt sur les sociétés, calculé par son script. Il a fallu une dizaine de minutes, au lieu d'une réponse jamais envoyée.
- **Le comptable reste indispensable.** Les cotisations sociales sont des ordres de grandeur, et ni le skill ni ses scripts ne les calculent. Il faut encore les vérifier, par exemple sur le simulateur de l'Urssaf.
- **Le skill est fait pour un dirigeant, pas pour un cabinet.** Avant tout conseil, il demande un fichier `company.json` qui décrit *une* société. Pour un comptable qui suit 100 clients, il faudrait un dossier par client.
- **Ça colle à ce qu'on entend en interview** : le client ne reproche pas la saisie, il reproche le manque de conseil. Si l'agent fait le travail répétitif, le comptable a du temps pour ces réponses-là.
