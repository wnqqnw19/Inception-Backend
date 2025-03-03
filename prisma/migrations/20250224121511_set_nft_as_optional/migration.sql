-- DropForeignKey
ALTER TABLE "nft_assets" DROP CONSTRAINT "nft_assets_nftId_fkey";

-- AlterTable
ALTER TABLE "nft_assets" ALTER COLUMN "nftId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "nft_assets" ADD CONSTRAINT "nft_assets_nftId_fkey" FOREIGN KEY ("nftId") REFERENCES "NFT"("id") ON DELETE SET NULL ON UPDATE CASCADE;
