-- Chạy script này trên DB nếu migrate deploy không chạy được.
-- Idempotent: an toàn chạy nhiều lần (ADD COLUMN IF NOT EXISTS).
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "x_percent" DOUBLE PRECISION;
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "y_percent" DOUBLE PRECISION;
ALTER TABLE "hotspots" ADD COLUMN IF NOT EXISTS "target_scene_id" UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'hotspots_target_scene_id_fkey'
  ) THEN
    ALTER TABLE "hotspots" ADD CONSTRAINT "hotspots_target_scene_id_fkey"
    FOREIGN KEY ("target_scene_id") REFERENCES "scenes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
