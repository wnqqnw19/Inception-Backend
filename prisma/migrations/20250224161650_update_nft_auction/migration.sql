/*
  Warnings:

  - You are about to drop the column `creatorId` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `tokenId` on the `NFT` table. All the data in the column will be lost.
  - The primary key for the `NFTAuction` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `nftId` on the `NFTAuction` table. All the data in the column will be lost.
  - You are about to drop the `nft_assets` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `nft_metadata` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `nft_royalties` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `nft_wallets` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[nFTAuctionId]` on the table `NFT` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Bid" DROP CONSTRAINT "Bid_nFTAuctionId_fkey";

-- DropForeignKey
ALTER TABLE "NFTAuction" DROP CONSTRAINT "NFTAuction_nftId_fkey";

-- DropForeignKey
ALTER TABLE "nft_assets" DROP CONSTRAINT "nft_assets_nftId_fkey";

-- DropForeignKey
ALTER TABLE "nft_metadata" DROP CONSTRAINT "nft_metadata_nftId_fkey";

-- DropForeignKey
ALTER TABLE "nft_royalties" DROP CONSTRAINT "nft_royalties_assetId_fkey";

-- DropForeignKey
ALTER TABLE "nft_wallets" DROP CONSTRAINT "nft_wallets_additionalMetadataId_fkey";

-- DropIndex
DROP INDEX "Bid_nFTAuctionId_key";

-- DropIndex
DROP INDEX "NFT_tokenId_key";

-- AlterTable
ALTER TABLE "Bid" ALTER COLUMN "nFTAuctionId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "NFT" DROP COLUMN "creatorId",
DROP COLUMN "tokenId",
ADD COLUMN     "additionalMetadataId" TEXT,
ADD COLUMN     "nFTAuctionId" TEXT;

-- AlterTable
ALTER TABLE "NFTAuction" DROP CONSTRAINT "NFTAuction_pkey",
DROP COLUMN "nftId",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "NFTAuction_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "NFTAuction_id_seq";

-- DropTable
DROP TABLE "nft_assets";

-- DropTable
DROP TABLE "nft_metadata";

-- DropTable
DROP TABLE "nft_royalties";

-- DropTable
DROP TABLE "nft_wallets";

-- CreateTable
CREATE TABLE "NFTAsset" (
    "id" TEXT NOT NULL,
    "nftId" TEXT,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT,
    "exclusivity" TEXT,
    "transferType" TEXT,
    "duration" TEXT,
    "geography" TEXT,
    "transferrability" TEXT,
    "license" TEXT,
    "copyright" TEXT,
    "royaltyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NFTAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NFTRoyalty" (
    "id" TEXT NOT NULL,
    "creator" TEXT NOT NULL,
    "inception" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NFTRoyalty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdditionalMetadata" (
    "id" TEXT NOT NULL,
    "nftId" TEXT NOT NULL,
    "videoType" INTEGER NOT NULL,
    "contentType" TEXT NOT NULL,
    "subContent" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdditionalMetadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NFTWallet" (
    "id" TEXT NOT NULL,
    "additionalMetadataId" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "percentage" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NFTWallet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdditionalMetadata_nftId_key" ON "AdditionalMetadata"("nftId");

-- CreateIndex
CREATE UNIQUE INDEX "NFT_nFTAuctionId_key" ON "NFT"("nFTAuctionId");

-- AddForeignKey
ALTER TABLE "NFT" ADD CONSTRAINT "NFT_nFTAuctionId_fkey" FOREIGN KEY ("nFTAuctionId") REFERENCES "NFTAuction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NFTAsset" ADD CONSTRAINT "NFTAsset_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NFTAsset" ADD CONSTRAINT "NFTAsset_royaltyId_fkey" FOREIGN KEY ("royaltyId") REFERENCES "NFTRoyalty"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdditionalMetadata" ADD CONSTRAINT "AdditionalMetadata_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NFTWallet" ADD CONSTRAINT "NFTWallet_additionalMetadataId_fkey" FOREIGN KEY ("additionalMetadataId") REFERENCES "AdditionalMetadata"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_nFTAuctionId_fkey" FOREIGN KEY ("nFTAuctionId") REFERENCES "NFTAuction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
