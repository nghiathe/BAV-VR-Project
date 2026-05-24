-- Add GRID to ResourceType enum (for grid resources). IF NOT EXISTS in PG 15+.
ALTER TYPE "ResourceType" ADD VALUE IF NOT EXISTS 'GRID';

-- Add metadata column to resources (JSONB for GRID items)
ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "metadata" JSONB;
