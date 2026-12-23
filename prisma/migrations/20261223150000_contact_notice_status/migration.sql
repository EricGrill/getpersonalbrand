-- CreateEnum
CREATE TYPE "ContactNoticeStatus" AS ENUM ('sent', 'failed', 'skipped');

-- AlterTable
ALTER TABLE "ContactMessage"
ADD COLUMN "noticeStatus" "ContactNoticeStatus",
ADD COLUMN "noticeAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "noticeSentAt" TIMESTAMP(3),
ADD COLUMN "noticeNextAttemptAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "ContactMessage_noticeStatus_noticeNextAttemptAt_idx" ON "ContactMessage"("noticeStatus", "noticeNextAttemptAt");
