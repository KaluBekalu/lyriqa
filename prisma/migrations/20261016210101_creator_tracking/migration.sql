-- DropIndex
DROP INDEX "Album_titleLatin_trgm_idx";

-- DropIndex
DROP INDEX "Album_title_trgm_idx";

-- DropIndex
DROP INDEX "Artist_nameLatin_trgm_idx";

-- DropIndex
DROP INDEX "Artist_name_trgm_idx";

-- DropIndex
DROP INDEX "Song_searchText_trgm_idx";

-- DropIndex
DROP INDEX "Song_titleLatin_trgm_idx";

-- DropIndex
DROP INDEX "Song_title_trgm_idx";

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "createdById" TEXT;

-- AlterTable
ALTER TABLE "CategoryGroup" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "createdById" TEXT;

-- AddForeignKey
ALTER TABLE "CategoryGroup" ADD CONSTRAINT "CategoryGroup_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
