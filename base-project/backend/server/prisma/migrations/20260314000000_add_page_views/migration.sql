-- CreateTable
CREATE TABLE "page_views" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "path" VARCHAR(512) NOT NULL,
    "virtual_room_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "page_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "page_views_created_at_idx" ON "page_views"("created_at");

-- CreateIndex
CREATE INDEX "page_views_virtual_room_id_idx" ON "page_views"("virtual_room_id");

-- AddForeignKey
ALTER TABLE "page_views" ADD CONSTRAINT "page_views_virtual_room_id_fkey" FOREIGN KEY ("virtual_room_id") REFERENCES "virtual_rooms"("id") ON DELETE SET NULL ON UPDATE CASCADE;
