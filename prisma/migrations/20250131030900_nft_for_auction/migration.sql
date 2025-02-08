-- CreateTable
CREATE TABLE "AuctionNFT" (
    "id" SERIAL NOT NULL,
    "auctionId" INTEGER NOT NULL,
    "minBid" INTEGER,
    "endTime" TEXT,
    "metadataURI" TEXT,
    "highestBidder" TEXT,
    "highestBid" TEXT,
    "bidderNum" INTEGER NOT NULL,
    "status" "AuctionStatus" NOT NULL,

    CONSTRAINT "AuctionNFT_pkey" PRIMARY KEY ("id")
);
