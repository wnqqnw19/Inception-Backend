/*
  Warnings:

  - The values [COMPLETED,CANCELED] on the enum `AuctionStatus` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `startTime` to the `AuctionNFT` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `AuctionNFT` table without a default value. This is not possible if the table is not empty.
  - Made the column `minBid` on table `AuctionNFT` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `endTime` to the `AuctionNFT` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "BidStatus" AS ENUM ('PLACED', 'OUTBID', 'WINNING', 'WON', 'REFUNDED');

-- AlterEnum
BEGIN;
CREATE TYPE "AuctionStatus_new" AS ENUM ('PENDING', 'ACTIVE', 'ENDED', 'CANCELLED');
ALTER TABLE "Auction" ALTER COLUMN "status" TYPE "AuctionStatus_new" USING ("status"::text::"AuctionStatus_new");
ALTER TABLE "AuctionNFT" ALTER COLUMN "status" TYPE "AuctionStatus_new" USING ("status"::text::"AuctionStatus_new");
ALTER TYPE "AuctionStatus" RENAME TO "AuctionStatus_old";
ALTER TYPE "AuctionStatus_new" RENAME TO "AuctionStatus";
DROP TYPE "AuctionStatus_old";
COMMIT;

-- AlterTable
ALTER TABLE "AuctionNFT" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "currentBid" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "endedAt" TIMESTAMP(3),
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mediaType" TEXT,
ADD COLUMN     "mediaUrl" TEXT,
ADD COLUMN     "startTime" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "startedAt" TIMESTAMP(3),
ADD COLUMN     "title" TEXT,
ADD COLUMN     "totalBids" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "winner" TEXT,
ADD COLUMN     "winningBid" TEXT,
ALTER COLUMN "minBid" SET NOT NULL,
DROP COLUMN "endTime",
ADD COLUMN     "endTime" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "bidderNum" SET DEFAULT 0,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "Bid" (
    "id" SERIAL NOT NULL,
    "auctionId" INTEGER NOT NULL,
    "bidder" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "txHash" TEXT,
    "status" "BidStatus" NOT NULL DEFAULT 'PLACED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Bid_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Bid_auctionId_amount_idx" ON "Bid"("auctionId", "amount");

-- CreateIndex
CREATE INDEX "Bid_bidder_idx" ON "Bid"("bidder");

-- CreateIndex
CREATE INDEX "AuctionNFT_status_isActive_idx" ON "AuctionNFT"("status", "isActive");

-- CreateIndex
CREATE INDEX "AuctionNFT_auctionId_idx" ON "AuctionNFT"("auctionId");

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "AuctionNFT"("auctionId") ON DELETE RESTRICT ON UPDATE CASCADE;
