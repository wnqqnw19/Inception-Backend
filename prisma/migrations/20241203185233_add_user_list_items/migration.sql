-- CreateTable
CREATE TABLE "UserListItems" (
    "id" SERIAL NOT NULL,
    "age" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "profession" TEXT NOT NULL,
    "talent" TEXT NOT NULL,
    "auctionItem" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserListItems_pkey" PRIMARY KEY ("id")
);
