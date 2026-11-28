-- Expertises de conseil normalisées (déclarées ou déduites du secteur) et types de clients.
ALTER TABLE experts ADD COLUMN expertises_deduites TEXT NOT NULL DEFAULT '[]';
ALTER TABLE experts ADD COLUMN clienteles TEXT NOT NULL DEFAULT '[]';
