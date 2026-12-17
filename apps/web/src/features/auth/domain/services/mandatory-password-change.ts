export interface SessionUserFlag {
  debeCambiarContrasena?: boolean | null;
}

export function shouldShowMandatoryPasswordDialog(params: {
  sessionUser?: SessionUserFlag | null;
  isSessionPending: boolean;
  storeUser?: SessionUserFlag | null;
}): boolean {
  if (params.sessionUser) {
    return Boolean(params.sessionUser.debeCambiarContrasena);
  }
  if (params.isSessionPending && params.storeUser) {
    return Boolean(params.storeUser.debeCambiarContrasena);
  }
  return false;
}
