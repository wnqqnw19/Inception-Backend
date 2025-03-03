/*
  Warnings:

  - You are about to drop the column `metadataId` on the `nft_wallets` table. All the data in the column will be lost.
  - Added the required column `additionalMetadataId` to the `nft_wallets` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "nft_wallets" DROP CONSTRAINT "nft_wallets_metadataId_fkey";

-- AlterTable
ALTER TABLE "nft_wallets" DROP COLUMN "metadataId",
ADD COLUMN     "additionalMetadataId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "nft_wallets" ADD CONSTRAINT "nft_wallets_additionalMetadataId_fkey" FOREIGN KEY ("additionalMetadataId") REFERENCES "nft_metadata"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
