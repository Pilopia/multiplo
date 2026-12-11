import { EDITORIAL_GLOSSARY_ES_419 } from './editorial-contract.js';

const MESSAGES = Object.freeze({
  401: EDITORIAL_GLOSSARY_ES_419.unauthorized.replace('.', '. Puedes jugar gratis o volver a iniciar sesión.'),
  403: `${EDITORIAL_GLOSSARY_ES_419.forbidden} Puedes jugar gratis sin perder tu progreso.`,
  423: `El acceso infantil está temporalmente indisponible. Puedes jugar gratis sin perder tu progreso.`,
  429: `${EDITORIAL_GLOSSARY_ES_419.rateLimited} Tu progreso local está a salvo.`
});

const RECOVERY_MESSAGES = Object.freeze({
  RECOVERY_UNAVAILABLE: 'El token de recuperación no está disponible. Comprueba el token obtenido fuera de Múltiplo.',
  INVALID_PASSWORD: 'Corrige la contraseña: debe tener entre 8 y 64 caracteres.',
  423: 'La recuperación infantil está temporalmente bloqueada. Espera y vuelve a intentarlo más tarde.',
  429: 'Demasiados intentos de recuperación. Espera antes de volver a intentarlo.'
});

export function recoveryErrorMessage(error) {
  const code = error?.code;
  if (code && RECOVERY_MESSAGES[code]) return RECOVERY_MESSAGES[code];
  const status = Number(error?.status || 0);
  if (RECOVERY_MESSAGES[status]) return RECOVERY_MESSAGES[status];
  if (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || '')) {
    return 'No hay conexión con la recuperación. Puedes jugar gratis sin perder tu progreso.';
  }
  return 'No se pudo completar la recuperación. Puedes jugar gratis o corregir los datos.';
}

export function identityErrorMessage(error) {
  const status = Number(error?.status || 0);
  if (MESSAGES[status]) return MESSAGES[status];
  if (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || '')) {
    return 'No hay conexión con el acceso. Puedes jugar gratis sin perder tu progreso.';
  }
  return 'No se pudo completar el acceso. Puedes jugar gratis o reintentar.';
}
