const MESSAGES = Object.freeze({
  401: 'Tu sesión ya no está disponible. Puedes jugar gratis o volver a iniciar sesión.',
  403: 'Este acceso no está autorizado. Puedes jugar gratis sin perder tu progreso.',
  423: 'El acceso infantil está temporalmente indisponible. Puedes jugar gratis sin perder tu progreso.',
  429: 'Espera un momento antes de intentar de nuevo. Tu progreso local está a salvo.'
});

export function identityErrorMessage(error) {
  const status = Number(error?.status || 0);
  if (MESSAGES[status]) return MESSAGES[status];
  if (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || '')) {
    return 'No hay conexión con el acceso. Puedes jugar gratis sin perder tu progreso.';
  }
  return 'No se pudo completar el acceso. Puedes jugar gratis o reintentar.';
}
