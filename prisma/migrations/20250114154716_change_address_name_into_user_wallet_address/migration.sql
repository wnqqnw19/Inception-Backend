/*
  Warnings:

  - You are about to drop the column `userWalletAddr` on the `Auction` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userWalletAddress]` on the table `Auction` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userWalletAddress` to the `Auction` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Auction_userWalletAddr_key";

-- AlterTable
ALTER TABLE "Auction" DROP COLUMN "userWalletAddr",
ADD COLUMN     "userWalletAddress" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Auction_userWalletAddress_key" ON "Auction"("userWalletAddress");
