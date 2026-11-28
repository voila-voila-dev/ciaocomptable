-- Annuaire des experts-comptables. Les listes (spécialités, expertises) sont en JSON.
CREATE TABLE experts (
  id INTEGER PRIMARY KEY,
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL,
  titre TEXT,
  ville TEXT,
  cabinet TEXT,
  site_web TEXT,
  effectif TEXT,
  linkedin TEXT,
  photo TEXT,
  specialites TEXT NOT NULL DEFAULT '[]',
  expertises TEXT NOT NULL DEFAULT '[]',
  typologie_clients TEXT,
  generaliste INTEGER NOT NULL DEFAULT 0
);
