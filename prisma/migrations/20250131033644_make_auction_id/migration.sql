/*
  Warnings:

  - A unique constraint covering the columns `[auctionId]` on the table `AuctionNFT` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "AuctionNFT_auctionId_key" ON "AuctionNFT"("auctionId");
