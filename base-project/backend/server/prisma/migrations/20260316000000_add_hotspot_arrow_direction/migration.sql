-- Add optional arrow direction for SCENE-type hotspots: up, down, left, right
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "arrow_direction" VARCHAR(10);
