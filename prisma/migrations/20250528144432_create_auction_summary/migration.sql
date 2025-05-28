-- CreateTable
CREATE TABLE "AuctionGroupAssetSummary" (
    "id" SERIAL NOT NULL,
    "auctionId" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "groupId" INTEGER NOT NULL,
    "assetCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuctionGroupAssetSummary_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AuctionGroupAssetSummary" ADD CONSTRAINT "AuctionGroupAssetSummary_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "NFTAuction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuctionGroupAssetSummary" ADD CONSTRAINT "AuctionGroupAssetSummary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
