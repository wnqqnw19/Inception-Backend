-- CreateEnum
CREATE TYPE "TimeUnit" AS ENUM ('SECONDS', 'MINUTES', 'HOURS');

-- CreateTable
CREATE TABLE "Reminder" (
    "id" SERIAL NOT NULL,
    "time" INTEGER NOT NULL,
    "unit" "TimeUnit" NOT NULL,
    "auctionId" INTEGER NOT NULL,

    CONSTRAINT "Reminder_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Reminder" ADD CONSTRAINT "Reminder_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
