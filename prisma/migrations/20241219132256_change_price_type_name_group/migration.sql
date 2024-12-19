/*
  Warnings:

  - You are about to drop the column `type` on the `Group` table. All the data in the column will be lost.
  - Added the required column `priceType` to the `Group` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Group" DROP COLUMN "type",
ADD COLUMN     "priceType" TEXT NOT NULL;
