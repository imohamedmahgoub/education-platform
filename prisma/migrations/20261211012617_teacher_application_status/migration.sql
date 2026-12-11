/*
  Warnings:

  - You are about to drop the column `isApproved` on the `TeacherProfile` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "TeacherApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- Add the new status column while preserving existing approval data.
ALTER TABLE "TeacherProfile"
ADD COLUMN "applicationStatus" "TeacherApplicationStatus" NOT NULL DEFAULT 'PENDING';

-- Preserve previously approved teachers.
UPDATE "TeacherProfile"
SET "applicationStatus" = 'APPROVED'
WHERE "isApproved" = true;

-- Remove the old boolean column after migrating its data.
ALTER TABLE "TeacherProfile"
DROP COLUMN "isApproved";
