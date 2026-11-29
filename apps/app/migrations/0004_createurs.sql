-- Experts vérifiés comme spécialistes de l'économie des créateurs (influenceurs, YouTubeurs, agences…).
-- 1 = spécialiste : badge, en tête des sélections. Pour marquer un expert :
--   bun run wrangler d1 execute hellocompta-db --remote --command "UPDATE experts SET createurs = 1 WHERE id = 42"
ALTER TABLE experts ADD COLUMN createurs INTEGER NOT NULL DEFAULT 0;
