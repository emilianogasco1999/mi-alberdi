-- CreateEnum
CREATE TYPE "fuente_turno_farmacia" AS ENUM ('cofatuc', 'manual');

-- CreateTable
CREATE TABLE "farmacias_turno" (
    "id" UUID NOT NULL,
    "fecha" DATE NOT NULL,
    "nombre" VARCHAR(180) NOT NULL,
    "domicilio" VARCHAR(255),
    "telefono" VARCHAR(60),
    "titulo_fecha" VARCHAR(160),
    "aviso_horario" TEXT,
    "fuente" "fuente_turno_farmacia" NOT NULL DEFAULT 'cofatuc',
    "sincronizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "farmacias_turno_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "farmacias_turno_fecha_idx" ON "farmacias_turno"("fecha");

-- CreateIndex
CREATE UNIQUE INDEX "farmacias_turno_fecha_nombre_key" ON "farmacias_turno"("fecha", "nombre");
