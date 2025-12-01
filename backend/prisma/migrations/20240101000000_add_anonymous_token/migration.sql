-- AlterTable
ALTER TABLE "incidents" ADD COLUMN "anonymousToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "incidents_anonymousToken_key" ON "incidents"("anonymousToken");

-- CreateIndex
CREATE INDEX "incidents_anonymousToken_idx" ON "incidents"("anonymousToken");

