-- AlterTable: add x_percent, y_percent, target_scene_id (separate statements for compatibility)
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "x_percent" DOUBLE PRECISION;
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "y_percent" DOUBLE PRECISION;
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "target_scene_id" UUID;

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'hotspots_target_scene_id_fkey'
  ) THEN
    ALTER TABLE "hotspots" ADD CONSTRAINT "hotspots_target_scene_id_fkey"
    FOREIGN KEY ("target_scene_id") REFERENCES "scenes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
