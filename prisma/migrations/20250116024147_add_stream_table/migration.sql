-- DropIndex
DROP INDEX "Auction_userWalletAddress_key";

-- CreateTable
CREATE TABLE "Stream" (
    "id" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "serverUrl" TEXT NOT NULL,
    "roomname" TEXT NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Stream_pkey" PRIMARY KEY ("id")
);
