-- Which writing system a language uses. Fidel-script languages keep the
-- Ge'ez + Latin title pair; Latin-script ones get a single title field.
ALTER TABLE "Language" ADD COLUMN "ethiopic" BOOLEAN NOT NULL DEFAULT true;

UPDATE "Language" SET "ethiopic" = false
WHERE "code" IN ('om', 'en', 'so', 'aa', 'sw', 'fr', 'ar')
   OR lower("nameLatin") IN ('afaan oromoo', 'oromo', 'english', 'somali', 'afar', 'swahili');
