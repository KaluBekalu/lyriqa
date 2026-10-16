-- CreateIndex
CREATE INDEX "Album_title_trgm_idx" ON "Album" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Album_titleLatin_trgm_idx" ON "Album" USING GIN ("titleLatin" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Artist_name_trgm_idx" ON "Artist" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Artist_nameLatin_trgm_idx" ON "Artist" USING GIN ("nameLatin" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Song_searchText_trgm_idx" ON "Song" USING GIN ("searchText" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Song_title_trgm_idx" ON "Song" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Song_titleLatin_trgm_idx" ON "Song" USING GIN ("titleLatin" gin_trgm_ops);
