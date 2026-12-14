import { prisma } from '../database/prisma.service.js';

export type FindAdminEmails = () => Promise<string[]>;

const findAdminEmailsInDb: FindAdminEmails = async () => {
  const admins = await prisma.user.findMany({
    where: {
      role: 'admin',
      banned: { not: true },
    },
    select: { email: true },
  });
  return admins.map((a) => a.email);
};

/**
 * Resuelve los destinatarios de avisos administrativos:
 * 1. Si `ADMIN_ALERT_EMAILS` está definida (lista separada por comas), usa esa lista.
 * 2. Caso contrario, consulta los usuarios con rol `admin` activos en la base de datos.
 */
export const resolveAdminAlertRecipients = async (options?: {
  envValue?: string;
  findAdminEmails?: FindAdminEmails;
  excludeEmail?: string | null;
}): Promise<string[]> => {
  const rawEnv = options?.envValue ?? process.env.ADMIN_ALERT_EMAILS ?? '';
  const fromEnv = rawEnv
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const candidates =
    fromEnv.length > 0
      ? fromEnv
      : await (options?.findAdminEmails ?? findAdminEmailsInDb)();

  const excluded = options?.excludeEmail?.trim().toLowerCase();
  const unique = new Map<string, string>();

  for (const email of candidates) {
    const trimmed = email.trim();
    const normalized = trimmed.toLowerCase();
    if (!trimmed || (excluded && normalized === excluded)) continue;
    if (!unique.has(normalized)) {
      unique.set(normalized, trimmed);
    }
  }

  return Array.from(unique.values());
};
