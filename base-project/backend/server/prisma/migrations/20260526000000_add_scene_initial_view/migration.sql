-- Add initial view fields to scenes table (degrees: yaw -180..180, pitch -90..90, fov 30..120)
ALTER TABLE "scenes" ADD COLUMN "initial_yaw"   DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "scenes" ADD COLUMN "initial_pitch"  DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "scenes" ADD COLUMN "initial_fov"    DOUBLE PRECISION NOT NULL DEFAULT 60;
