/*
  Warnings:

  - Added the required column `groupId` to the `Group` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "groupId" INTEGER NOT NULL;
