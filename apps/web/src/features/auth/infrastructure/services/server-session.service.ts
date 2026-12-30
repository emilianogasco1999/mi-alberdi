import axios from 'axios';
import { headers } from 'next/headers';
import { API_ORIGIN } from '@/core/config/api-origin';
import { parseRolUsuario, type SessionSummary } from '../../domain/services/session-role';

const SESSION_TIMEOUT_MS = 3000;

interface SessionPayload {
  user?: {
    email?: string | null;
    role?: string | null;
  } | null;
}

export async function getCurrentSessionSummary(): Promise<SessionSummary | null> {
  try {
    const headerList = await headers();
    const cookie = headerList.get('cookie') ?? '';
    if (!cookie.includes('session_token')) return null;

    const { data } = await axios.get<SessionPayload | null>(`${API_ORIGIN}/api/auth/get-session`, {
      headers: { cookie },
      timeout: SESSION_TIMEOUT_MS,
    });

    if (!data?.user?.email) return null;

    return {
      email: data.user.email,
      rol: parseRolUsuario(data.user.role),
    };
  } catch {
    return null;
  }
}
