-- HU-12 (POW-202): review states for new businesses.
-- Enum values live in their own migration: PostgreSQL does not allow using a value
-- added by ALTER TYPE ... ADD VALUE in the same transaction that adds it.
ALTER TYPE "estado_negocio" ADD VALUE IF NOT EXISTS 'pendiente' BEFORE 'activo';
ALTER TYPE "estado_negocio" ADD VALUE IF NOT EXISTS 'rechazado' AFTER 'activo';
