-- DropForeignKey
ALTER TABLE "NFTAuction" DROP CONSTRAINT "NFTAuction_userId_fkey";

-- AlterTable
ALTER TABLE "NFTAuction" ALTER COLUMN "userId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "NFTAuction" ADD CONSTRAINT "NFTAuction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
