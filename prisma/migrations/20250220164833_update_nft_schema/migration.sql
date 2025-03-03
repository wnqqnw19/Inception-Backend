/*
  Warnings:

  - You are about to drop the column `nftId` on the `Asset` table. All the data in the column will be lost.
  - You are about to drop the column `artworkUri` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `assetId` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `audioUri` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `license` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `metadataUri` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `provenance` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `royalties` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `unlockable_content` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the column `videoUri` on the `NFT` table. All the data in the column will be lost.
  - You are about to drop the `Attribute` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Collaborator` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "NFTStatus" AS ENUM ('DRAFT', 'MINTED', 'LISTED', 'SOLD', 'TRANSFERRED');

-- DropForeignKey
ALTER TABLE "Asset" DROP CONSTRAINT "Asset_NFT_fkey";

-- DropForeignKey
ALTER TABLE "Attribute" DROP CONSTRAINT "Attribute_nftId_fkey";

-- DropForeignKey
ALTER TABLE "Collaborator" DROP CONSTRAINT "Collaborator_attrId_fkey";

-- DropIndex
DROP INDEX "NFT_creatorId_key";

-- AlterTable
ALTER TABLE "Asset" DROP COLUMN "nftId";

-- AlterTable
ALTER TABLE "NFT" DROP COLUMN "artworkUri",
DROP COLUMN "assetId",
DROP COLUMN "audioUri",
DROP COLUMN "license",
DROP COLUMN "metadataUri",
DROP COLUMN "provenance",
DROP COLUMN "royalties",
DROP COLUMN "unlockable_content",
DROP COLUMN "videoUri",
ADD COLUMN     "associatedArtwork" TEXT,
ADD COLUMN     "status" "NFTStatus" NOT NULL DEFAULT 'DRAFT',
ALTER COLUMN "tokenId" DROP NOT NULL;

-- DropTable
DROP TABLE "Attribute";

-- DropTable
DROP TABLE "Collaborator";

-- CreateTable
CREATE TABLE "nft_assets" (
    "id" TEXT NOT NULL,
    "nftId" TEXT NOT NULL,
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
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nft_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nft_royalties" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "creator" TEXT NOT NULL,
    "inception" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nft_royalties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nft_metadata" (
    "id" TEXT NOT NULL,
    "nftId" TEXT NOT NULL,
    "videoType" INTEGER NOT NULL,
    "contentType" TEXT NOT NULL,
    "subContent" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nft_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nft_wallets" (
    "id" TEXT NOT NULL,
    "metadataId" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "percentage" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nft_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nft_royalties_assetId_key" ON "nft_royalties"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "nft_metadata_nftId_key" ON "nft_metadata"("nftId");

-- AddForeignKey
ALTER TABLE "nft_assets" ADD CONSTRAINT "nft_assets_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nft_royalties" ADD CONSTRAINT "nft_royalties_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "nft_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nft_metadata" ADD CONSTRAINT "nft_metadata_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nft_wallets" ADD CONSTRAINT "nft_wallets_metadataId_fkey" FOREIGN KEY ("metadataId") REFERENCES "nft_metadata"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
