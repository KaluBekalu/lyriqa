-- The enum type "Language" collides with the new table name; move it aside first.
ALTER TYPE "Language" RENAME TO "Language_old";

-- CreateTable
CREATE TABLE "Language" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameLatin" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "builtin" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Language_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Language_code_key" ON "Language"("code");

-- Seed builtins (approved) and backfill songs from the enum column
INSERT INTO "Language" ("id", "code", "name", "nameLatin", "approved", "builtin") VALUES
  ('seed-lang-am', 'am', 'አማርኛ', 'Amharic', true, true),
  ('seed-lang-ti', 'ti', 'ትግርኛ', 'Tigrinya', true, true),
  ('seed-lang-om', 'om', 'Afaan Oromoo', 'Afaan Oromoo', true, true);

ALTER TABLE "Song" ADD COLUMN "languageId" TEXT;
UPDATE "Song" SET "languageId" = CASE "language"
  WHEN 'AM' THEN 'seed-lang-am'
  WHEN 'TI' THEN 'seed-lang-ti'
  WHEN 'OM' THEN 'seed-lang-om'
  ELSE 'seed-lang-am' END;
ALTER TABLE "Song" ALTER COLUMN "languageId" SET NOT NULL;
ALTER TABLE "Song" ADD CONSTRAINT "Song_languageId_fkey"
  FOREIGN KEY ("languageId") REFERENCES "Language"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Song" DROP COLUMN "language";
DROP TYPE "Language_old";
