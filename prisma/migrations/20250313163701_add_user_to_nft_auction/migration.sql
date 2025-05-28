/*
  Warnings:

  - Added the required column `userId` to the `NFTAuction` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "NFTAuction" ADD COLUMN     "userId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "NFTAuction" ADD CONSTRAINT "NFTAuction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
