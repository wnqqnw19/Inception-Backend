/*
  Warnings:

  - You are about to drop the column `auctionId` on the `Bid` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nFTAuctionId]` on the table `Bid` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[tokenId]` on the table `NFTAuction` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `nFTAuctionId` to the `Bid` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Bid" DROP CONSTRAINT "Bid_auctionId_fkey";

-- DropIndex
DROP INDEX "Bid_auctionId_amount_idx";

-- DropIndex
DROP INDEX "Bid_bidder_idx";

-- AlterTable
ALTER TABLE "Bid" DROP COLUMN "auctionId",
ADD COLUMN     "nFTAuctionId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Bid_nFTAuctionId_key" ON "Bid"("nFTAuctionId");

-- CreateIndex
CREATE UNIQUE INDEX "NFTAuction_tokenId_key" ON "NFTAuction"("tokenId");

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_nFTAuctionId_fkey" FOREIGN KEY ("nFTAuctionId") REFERENCES "NFTAuction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
