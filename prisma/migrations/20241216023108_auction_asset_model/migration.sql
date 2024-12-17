-- CreateTable
CREATE TABLE "Asset" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "exclusive" JSONB NOT NULL,
    "transferrable" JSONB NOT NULL,
    "license" JSONB NOT NULL,
    "term" JSONB NOT NULL,
    "copyright" JSONB NOT NULL,
    "royalty" JSONB NOT NULL,
    "groupId" INTEGER NOT NULL,
    "auctionId" INTEGER NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Group" (
    "id" SERIAL NOT NULL,
    "price" TEXT NOT NULL,

    CONSTRAINT "Group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Wallet" (
    "id" SERIAL NOT NULL,
    "address" TEXT NOT NULL,
    "percentage" TEXT NOT NULL,
    "groupId" INTEGER NOT NULL,

    CONSTRAINT "Wallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Auction" (
    "id" SERIAL NOT NULL,
    "start_date" TEXT NOT NULL,
    "start_time" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "live_duration" INTEGER NOT NULL,
    "biddingDurationId" INTEGER NOT NULL,

    CONSTRAINT "Auction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BiddingDuration" (
    "id" SERIAL NOT NULL,
    "value" INTEGER NOT NULL,
    "unit" TEXT NOT NULL,

    CONSTRAINT "BiddingDuration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Asset_groupId_key" ON "Asset"("groupId");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_auctionId_key" ON "Asset"("auctionId");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_address_key" ON "Wallet"("address");

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_Group_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_Auction_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wallet" ADD CONSTRAINT "Wallet_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Auction" ADD CONSTRAINT "Auction_BiddingDuration_fkey" FOREIGN KEY ("biddingDurationId") REFERENCES "BiddingDuration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
