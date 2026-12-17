-- HU-12 (POW-202): new businesses wait for review before being published.
-- Existing rows keep their current state; only new rows default to 'pendiente'.

-- AlterTable
ALTER TABLE "negocios" ADD COLUMN     "motivo_rechazo" TEXT,
ADD COLUMN     "revisado_en" TIMESTAMPTZ(6),
ADD COLUMN     "revisado_por" TEXT,
ALTER COLUMN "estado" SET DEFAULT 'pendiente';

-- CreateIndex
CREATE INDEX "negocios_estado_creado_en_idx" ON "negocios"("estado", "creado_en");

-- AddForeignKey
ALTER TABLE "negocios" ADD CONSTRAINT "negocios_revisado_por_fkey" FOREIGN KEY ("revisado_por") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
