-- Demandes de mise en relation issues du questionnaire « Trouver mon comptable ».
CREATE TABLE demandes (
  id INTEGER PRIMARY KEY,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL,
  telephone TEXT NOT NULL,
  email TEXT NOT NULL,
  reponses TEXT NOT NULL,
  shortlist TEXT NOT NULL
);
