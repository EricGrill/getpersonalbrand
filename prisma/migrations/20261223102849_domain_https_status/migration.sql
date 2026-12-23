-- AlterTable
ALTER TABLE "Domain" ADD COLUMN     "servingAt" TIMESTAMP(3),
ADD COLUMN     "servingCheckedAt" TIMESTAMP(3),
ADD COLUMN     "servingError" TEXT;

-- CreateTable
CREATE TABLE "DomainSync" (
    "id" TEXT NOT NULL,
    "lastSyncAt" TIMESTAMP(3),
    "lastRouteWriteAt" TIMESTAMP(3),
    "lastSyncError" TEXT,

    CONSTRAINT "DomainSync_pkey" PRIMARY KEY ("id")
);
