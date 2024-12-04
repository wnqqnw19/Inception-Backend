/*
  Warnings:

  - You are about to drop the column `idToken` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "User_idToken_key";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "idToken";
