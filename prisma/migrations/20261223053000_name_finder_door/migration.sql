-- CreateTable
CREATE TABLE "NameFinderDoorEvent" (
    "id" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "domain" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NameFinderDoorEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NameFinderDoorEvent_eventType_createdAt_idx" ON "NameFinderDoorEvent"("eventType", "createdAt");

-- CreateIndex
CREATE INDEX "NameFinderDoorEvent_createdAt_idx" ON "NameFinderDoorEvent"("createdAt");
