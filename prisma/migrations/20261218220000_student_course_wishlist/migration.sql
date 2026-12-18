CREATE TABLE "SavedCourse" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedCourse_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SavedCourse_studentId_courseId_key" ON "SavedCourse"("studentId", "courseId");
CREATE INDEX "SavedCourse_studentId_createdAt_idx" ON "SavedCourse"("studentId", "createdAt");
CREATE INDEX "SavedCourse_courseId_idx" ON "SavedCourse"("courseId");

ALTER TABLE "SavedCourse" ADD CONSTRAINT "SavedCourse_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SavedCourse" ADD CONSTRAINT "SavedCourse_courseId_fkey"
FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
