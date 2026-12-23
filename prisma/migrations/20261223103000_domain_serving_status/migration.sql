-- AlterTable
ALTER TABLE "Domain" ADD COLUMN "servingAt" TIMESTAMP(3),
ADD COLUMN "servingCheckedAt" TIMESTAMP(3),
ADD COLUMN "servingError" TEXT;

-- CreateTable
CREATE TABLE "DomainPipeline" (
    "id" TEXT NOT NULL,
    "lastSyncAt" TIMESTAMP(3),

    CONSTRAINT "DomainPipeline_pkey" PRIMARY KEY ("id")
);
