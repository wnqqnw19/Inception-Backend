/*
  Warnings:

  - Added the required column `video_content` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `video_type` to the `Auction` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Auction" ADD COLUMN     "sub_content" TEXT[],
ADD COLUMN     "video_content" TEXT NOT NULL,
ADD COLUMN     "video_type" INTEGER NOT NULL;
