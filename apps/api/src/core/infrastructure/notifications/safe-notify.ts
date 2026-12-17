/** Runs a notification and swallows failures: a notifier error must never fail the request. */
export const safeNotify = async (action: () => Promise<void>): Promise<void> => {
  try {
    await action();
  } catch (error) {
    console.error('[notificador-negocio] fallo al notificar', error);
  }
};
