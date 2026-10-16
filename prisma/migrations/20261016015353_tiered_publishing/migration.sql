-- AlterTable
ALTER TABLE "Song" ADD COLUMN     "lyricsVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "sourceUrl" TEXT;
