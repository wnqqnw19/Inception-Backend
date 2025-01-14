/*
  Warnings:

  - A unique constraint covering the columns `[userWalletAddr]` on the table `Auction` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userWalletAddr` to the `Auction` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Auction" ADD COLUMN     "userWalletAddr" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Auction_userWalletAddr_key" ON "Auction"("userWalletAddr");
