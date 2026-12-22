-- CreateTable
CREATE TABLE "MarketingAnalyticsEvent" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "referrer" TEXT,
    "country" TEXT,
    "deviceType" TEXT,
    "visitorHash" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketingAnalyticsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketingAnalyticsEvent_timestamp_idx" ON "MarketingAnalyticsEvent"("timestamp");

-- CreateIndex
CREATE INDEX "MarketingAnalyticsEvent_eventType_timestamp_idx" ON "MarketingAnalyticsEvent"("eventType", "timestamp");

-- CreateIndex
CREATE INDEX "MarketingAnalyticsEvent_path_timestamp_idx" ON "MarketingAnalyticsEvent"("path", "timestamp");
