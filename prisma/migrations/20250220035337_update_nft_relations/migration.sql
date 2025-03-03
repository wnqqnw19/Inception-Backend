/*
  Warnings:

  - You are about to drop the `AuctionNFT` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Bid" DROP CONSTRAINT "Bid_auctionId_fkey";

-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "nftId" TEXT;

-- DropTable
DROP TABLE "AuctionNFT";

-- CreateTable
CREATE TABLE "NFT" (
    "id" TEXT NOT NULL,
    "tokenId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "artworkUri" TEXT,
    "videoUri" TEXT,
    "audioUri" TEXT,
    "royalties" TEXT,
    "license" TEXT,
    "metadataUri" TEXT NOT NULL,
    "unlockable_content" TEXT,
    "provenance" TEXT,
    "assetId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NFT_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attribute" (
    "id" SERIAL NOT NULL,
    "nftId" TEXT NOT NULL,
    "creator" TEXT NOT NULL,
    "genre" TEXT NOT NULL,
    "mood_theme" TEXT,
    "key" TEXT,
    "bpm" INTEGER,
    "date_created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "session_details" TEXT,
    "limited_edition" BOOLEAN,

    CONSTRAINT "Attribute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Collaborator" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT,
    "attrId" INTEGER,

    CONSTRAINT "Collaborator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NFTAuction" (
    "id" SERIAL NOT NULL,
    "nftId" TEXT NOT NULL,
    "tokenId" TEXT NOT NULL,
    "minBid" TEXT NOT NULL,
    "currentBid" TEXT,
    "startTime" TIMESTAMP(3),
    "endTime" TIMESTAMP(3) NOT NULL,
    "metadataURI" TEXT,
    "mediaUrl" TEXT,
    "mediaType" TEXT,
    "highestBidder" TEXT,
    "highestBid" TEXT,
    "bidderNum" INTEGER NOT NULL DEFAULT 0,
    "totalBids" INTEGER NOT NULL DEFAULT 0,
    "winner" TEXT,
    "winningBid" TEXT,
    "status" "AuctionStatus" NOT NULL DEFAULT 'PENDING',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "NFTAuction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NFT_tokenId_key" ON "NFT"("tokenId");

-- CreateIndex
CREATE UNIQUE INDEX "NFT_creatorId_key" ON "NFT"("creatorId");

-- CreateIndex
CREATE UNIQUE INDEX "Attribute_nftId_key" ON "Attribute"("nftId");

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_NFT_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attribute" ADD CONSTRAINT "Attribute_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collaborator" ADD CONSTRAINT "Collaborator_attrId_fkey" FOREIGN KEY ("attrId") REFERENCES "Attribute"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NFTAuction" ADD CONSTRAINT "NFTAuction_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "NFTAuction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
