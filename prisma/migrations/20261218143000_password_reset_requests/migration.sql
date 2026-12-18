CREATE TYPE "PasswordResetRequestStatus" AS ENUM ('PENDING', 'REVIEWED');

CREATE TABLE "PasswordResetRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "PasswordResetRequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "PasswordResetRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PasswordResetRequest_status_createdAt_idx"
    ON "PasswordResetRequest"("status", "createdAt");

CREATE INDEX "PasswordResetRequest_userId_createdAt_idx"
    ON "PasswordResetRequest"("userId", "createdAt");

ALTER TABLE "PasswordResetRequest"
    ADD CONSTRAINT "PasswordResetRequest_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
