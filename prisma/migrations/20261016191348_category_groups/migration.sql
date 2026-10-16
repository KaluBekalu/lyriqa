-- CreateTable
CREATE TABLE "CategoryGroup" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameLatin" TEXT NOT NULL,
    "singleChoice" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CategoryGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CategoryGroup_slug_key" ON "CategoryGroup"("slug");

-- Seed the Theme group and backfill every existing category into it
INSERT INTO "CategoryGroup" ("id", "slug", "name", "nameLatin", "singleChoice")
VALUES ('seed-group-theme', 'theme', 'ገጽታ', 'Theme', false);

ALTER TABLE "Category" ADD COLUMN "groupId" TEXT;
UPDATE "Category" SET "groupId" = 'seed-group-theme';
ALTER TABLE "Category" ALTER COLUMN "groupId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_groupId_fkey"
  FOREIGN KEY ("groupId") REFERENCES "CategoryGroup"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
