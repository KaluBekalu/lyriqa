-- Trigram indexes so substring search (contains / ILIKE '%…%') uses an
-- index scan instead of a sequential scan over the whole catalog.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX "Song_searchText_trgm_idx" ON "Song" USING GIN ("searchText" gin_trgm_ops);
CREATE INDEX "Song_title_trgm_idx" ON "Song" USING GIN ("title" gin_trgm_ops);
CREATE INDEX "Song_titleLatin_trgm_idx" ON "Song" USING GIN ("titleLatin" gin_trgm_ops);
CREATE INDEX "Artist_name_trgm_idx" ON "Artist" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "Artist_nameLatin_trgm_idx" ON "Artist" USING GIN ("nameLatin" gin_trgm_ops);
CREATE INDEX "Album_title_trgm_idx" ON "Album" USING GIN ("title" gin_trgm_ops);
CREATE INDEX "Album_titleLatin_trgm_idx" ON "Album" USING GIN ("titleLatin" gin_trgm_ops);
