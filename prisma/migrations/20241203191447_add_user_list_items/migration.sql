/*
  Warnings:

  - You are about to drop the `UserListItems` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "UserListItems";

-- CreateTable
CREATE TABLE "UserListItem" (
    "id" SERIAL NOT NULL,
    "age" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "profession" TEXT NOT NULL,
    "talent" TEXT NOT NULL,
    "auctionItem" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserListItem_pkey" PRIMARY KEY ("id")
);
