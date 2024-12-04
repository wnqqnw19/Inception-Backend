-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_Address_fkey";

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "addressId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_Address_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE SET NULL ON UPDATE CASCADE;
