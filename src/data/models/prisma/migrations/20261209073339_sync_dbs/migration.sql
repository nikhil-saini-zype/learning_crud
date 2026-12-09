/*
  Warnings:

  - You are about to drop the column `triggerAt` on the `incidents` table. All the data in the column will be lost.
  - You are about to drop the column `montlyAlertQuota` on the `organisations` table. All the data in the column will be lost.
  - You are about to drop the column `expiredAt` on the `refresh_tokens` table. All the data in the column will be lost.
  - Added the required column `expiresAt` to the `refresh_tokens` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "IncidentStatus" ADD VALUE 'ESCALATED';

-- AlterTable
ALTER TABLE "incidents" DROP COLUMN "triggerAt",
ADD COLUMN     "triggeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "organisations" DROP COLUMN "montlyAlertQuota",
ADD COLUMN     "monthlyAlertQuota" INTEGER NOT NULL DEFAULT 1000;

-- AlterTable
ALTER TABLE "refresh_tokens" DROP COLUMN "expiredAt",
ADD COLUMN     "expiresAt" TIMESTAMP(3) NOT NULL;
