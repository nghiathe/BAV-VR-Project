-- AlterTable
ALTER TABLE "virtual_rooms" ADD COLUMN IF NOT EXISTS "is_main" BOOLEAN NOT NULL DEFAULT false;
