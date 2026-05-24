-- CreateEnum
CREATE TYPE "HotspotActionType" AS ENUM ('SCENE', 'RESOURCE_GRID');

-- AlterTable
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "action_type" "HotspotActionType" NOT NULL DEFAULT 'SCENE';
