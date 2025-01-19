/*
  Warnings:

  - You are about to drop the column `token` on the `Stream` table. All the data in the column will be lost.
  - Added the required column `status` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `authToken` to the `Stream` table without a default value. This is not possible if the table is not empty.
  - Added the required column `roomToken` to the `Stream` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AuctionStatus" AS ENUM ('PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Auction" ADD COLUMN     "status" "AuctionStatus" NOT NULL,
ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Stream" DROP COLUMN "token",
ADD COLUMN     "authToken" TEXT NOT NULL,
ADD COLUMN     "roomToken" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "Auction" ADD CONSTRAINT "Auction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
