/*
  Warnings:

  - You are about to drop the column `birthDateId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `gender` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `BirthDate` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[idToken]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_BirthDate_fkey";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "birthDateId",
DROP COLUMN "gender",
DROP COLUMN "password",
ADD COLUMN     "idToken" TEXT,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "profileImage" TEXT,
ADD COLUMN     "verifierId" TEXT,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "firstName" DROP NOT NULL,
ALTER COLUMN "lastName" DROP NOT NULL,
ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "role" DROP NOT NULL;

-- AlterTable
ALTER TABLE "UserListItem" ALTER COLUMN "age" DROP NOT NULL,
ALTER COLUMN "location" DROP NOT NULL,
ALTER COLUMN "profession" DROP NOT NULL,
ALTER COLUMN "talent" DROP NOT NULL,
ALTER COLUMN "auctionItem" DROP NOT NULL;

-- DropTable
DROP TABLE "BirthDate";

-- CreateIndex
CREATE UNIQUE INDEX "User_idToken_key" ON "User"("idToken");
