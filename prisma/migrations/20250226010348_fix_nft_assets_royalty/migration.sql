/*
  Warnings:

  - A unique constraint covering the columns `[royaltyId]` on the table `NFTAsset` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "NFTAsset_royaltyId_key" ON "NFTAsset"("royaltyId");
