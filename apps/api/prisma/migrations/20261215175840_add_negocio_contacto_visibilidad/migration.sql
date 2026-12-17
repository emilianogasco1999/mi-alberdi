-- AlterTable
ALTER TABLE "negocios" ADD COLUMN     "mostrar_email" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mostrar_facebook" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mostrar_instagram" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mostrar_sitio_web" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mostrar_telefono" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mostrar_tiktok" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mostrar_whatsapp" BOOLEAN NOT NULL DEFAULT true;
