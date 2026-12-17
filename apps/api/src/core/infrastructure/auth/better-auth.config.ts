import { betterAuth } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin } from 'better-auth/plugins';
import { prisma } from '../database/prisma.service.js';
import { getEmailService } from '../email/email.provider.js';
import { buildVerificationEmail } from '../email/verification-email.template.js';
import { buildWelcomeEmail } from '../email/welcome-email.template.js';
import { buildPasswordResetEmail } from '../email/password-reset-email.template.js';
import { buildPasswordChangedEmail } from '../email/password-changed-email.template.js';
import { buildAdminNuevoUsuarioEmail } from '../email/admin-alert-email.templates.js';
import {
  resolveAdminAlertRecipients,
  type FindAdminEmails,
} from '../notifications/admin-alert-recipients.js';

const getAppExploreUrl = (): string => process.env.CORS_ORIGIN || 'http://localhost:3000';

export const dispatchWelcomeEmail = (user: { email: string; name?: string | null }): void => {
  const emailPayload = buildWelcomeEmail({
    to: user.email,
    nombre: user.name,
    exploreUrl: getAppExploreUrl(),
  });

  void getEmailService()
    .sendEmail(emailPayload)
    .then(() => {
      console.info(`[WelcomeEmail] Correo de bienvenida enviado a ${user.email}`);
    })
    .catch((error: unknown) => {
      console.error('[WelcomeEmail] Error enviando correo de bienvenida:', error);
    });
};

export const dispatchAdminNewUserAlert = async (
  user: {
    email: string;
    name?: string | null;
    role?: string | null;
    emailVerified?: boolean;
  },
  findAdminEmails?: FindAdminEmails,
): Promise<void> => {
  const recipients = await resolveAdminAlertRecipients({
    findAdminEmails,
    excludeEmail: user.email,
  });

  const origen = user.emailVerified ? 'OAuth / Alta directa' : 'Registro público';

  for (const adminEmail of recipients) {
    const payload = buildAdminNuevoUsuarioEmail({
      to: adminEmail,
      nombreUsuario: user.name,
      emailUsuario: user.email,
      rol: user.role,
      origen,
    });

    await getEmailService()
      .sendEmail(payload)
      .then(() => {
        console.info(`[AdminAlert] Aviso de nuevo usuario (${user.email}) enviado a ${adminEmail}`);
      })
      .catch((error: unknown) => {
        console.error(`[AdminAlert] Error enviando aviso de nuevo usuario a ${adminEmail}:`, error);
      });
  }
};

export const handleUserCreatedAlerts = async (user: {
  email: string;
  name?: string | null;
  role?: string | null;
  emailVerified?: boolean;
}): Promise<void> => {
  // Usuarios creados ya verificados (OAuth como Google o alta por admin)
  // no pasan por afterEmailVerification, por eso reciben la bienvenida aquí.
  if (user.emailVerified) {
    dispatchWelcomeEmail(user);
  }

  void dispatchAdminNewUserAlert(user).catch((error: unknown) => {
    console.error('[AdminAlert] Error resolviendo destinatarios admin:', error);
  });
};

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || `http://localhost:${process.env.PORT_API || 4000}`,
  secret:
    process.env.BETTER_AUTH_SECRET ||
    process.env.JWT_SECRET ||
    'secret-key-better-auth-mi-alberdi-2026',
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  trustedOrigins: [
    process.env.CORS_ORIGIN || 'http://localhost:3000',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ],
  plugins: [
    admin({
      defaultRole: 'vecino',
      adminRoles: ['admin'],
    }),
  ],
  user: {
    additionalFields: {
      telefono: {
        type: 'string',
        required: false,
        input: false,
      },
      puedeProbarPremium: {
        type: 'boolean',
        required: false,
        defaultValue: true,
        input: false,
      },
      debeCambiarContrasena: {
        type: 'boolean',
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    resetPasswordTokenExpiresIn: 3600,
    sendResetPassword: async ({ user, url }) => {
      const emailPayload = buildPasswordResetEmail({
        to: user.email,
        nombre: user.name,
        url,
        expiresInMinutes: 60,
      });

      void getEmailService()
        .sendEmail(emailPayload)
        .catch((error: unknown) => {
          console.error('[PasswordReset] Error enviando correo de restablecimiento:', error);
        });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 3600,
    sendVerificationEmail: async ({ user, url }) => {
      const emailPayload = buildVerificationEmail({
        to: user.email,
        nombre: user.name,
        url,
      });

      void getEmailService()
        .sendEmail(emailPayload)
        .catch((error: unknown) => {
          console.error('[EmailVerification] Error enviando correo de verificación:', error);
        });
    },
    afterEmailVerification: async (user) => {
      dispatchWelcomeEmail(user);
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await handleUserCreatedAlerts(user);
        },
      },
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/change-password') return;
      const user = ctx.context.session?.user;
      if (!user || ctx.context.returned instanceof Error) return;

      await prisma.user.update({
        where: { id: user.id },
        data: { debeCambiarContrasena: false },
      });

      const emailPayload = buildPasswordChangedEmail({
        to: user.email,
        nombre: user.name,
        profileUrl: `${getAppExploreUrl()}/perfil`,
      });

      void getEmailService()
        .sendEmail(emailPayload)
        .catch((error: unknown) => {
          console.error('[PasswordChanged] Error enviando aviso de cambio de contraseña:', error);
        });
    }),
  },
});
