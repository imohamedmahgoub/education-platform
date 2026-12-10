/*
  Warnings:

  - The `system` column on the `StudentProfile` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `track` column on the `StudentProfile` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "EducationSystem" AS ENUM ('ALL', 'GENERAL', 'BACCALAUREATE');

-- CreateEnum
CREATE TYPE "Track" AS ENUM ('ALL', 'SCIENCE', 'MATH', 'LITERATURE', 'MEDICINE', 'ENGINEERING', 'BUSINESS', 'ARTS');

-- CreateEnum
CREATE TYPE "SubjectCategory" AS ENUM ('MAIN', 'PASS', 'ACTIVITY');

-- AlterTable
ALTER TABLE "StudentProfile" DROP COLUMN "system",
ADD COLUMN     "system" "EducationSystem" NOT NULL DEFAULT 'GENERAL',
DROP COLUMN "track",
ADD COLUMN     "track" "Track";

-- AlterTable
ALTER TABLE "Subject" ADD COLUMN     "descriptionAr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "icon" TEXT NOT NULL DEFAULT '📚';

-- CreateTable
CREATE TABLE "CurriculumEntry" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "stage" "Stage" NOT NULL,
    "grade" INTEGER NOT NULL,
    "system" "EducationSystem" NOT NULL DEFAULT 'ALL',
    "track" "Track" NOT NULL DEFAULT 'ALL',
    "category" "SubjectCategory" NOT NULL DEFAULT 'MAIN',
    "position" INTEGER NOT NULL DEFAULT 0,
    "nameAr" TEXT,
    "nameEn" TEXT,

    CONSTRAINT "CurriculumEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CurriculumEntry_stage_grade_idx" ON "CurriculumEntry"("stage", "grade");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumEntry_subjectId_stage_grade_system_track_key" ON "CurriculumEntry"("subjectId", "stage", "grade", "system", "track");

-- AddForeignKey
ALTER TABLE "CurriculumEntry" ADD CONSTRAINT "CurriculumEntry_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
