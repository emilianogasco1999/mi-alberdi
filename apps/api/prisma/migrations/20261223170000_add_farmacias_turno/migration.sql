-- CreateTable
CREATE TABLE "farmacias_turno" (
    "fecha" DATE NOT NULL,
    "titulo_fecha" TEXT,
    "aviso_horario" TEXT,
    "farmacias" JSONB NOT NULL,
    "actualizado_en" TIMESTAMPTZ(6),
    "ultimo_intento_en" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "farmacias_turno_pkey" PRIMARY KEY ("fecha")
);
