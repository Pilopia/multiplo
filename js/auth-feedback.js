import { EDITORIAL_GLOSSARY_ES_419, EDITORIAL_GLOSSARY_PT_BR, EDITORIAL_GLOSSARY_EN_US } from './editorial-contract.js';
import { classifyIdentityFailure } from './auth-error.js';

const MESSAGES = Object.freeze({
  'es-419': Object.freeze({
    'session-unavailable': `La sesión no está disponible. No estás autorizado para continuar ahora. Puedes jugar gratis sin perder tu progreso.`,
    'service-unavailable': 'El servicio para adultos está temporalmente indisponible. Puedes jugar gratis sin perder tu progreso.',
    'rate-limited': `${EDITORIAL_GLOSSARY_ES_419.rateLimited} Tu progreso local está a salvo.`,
    connection: 'No hay conexión con el acceso. Puedes jugar gratis sin perder tu progreso.',
    undetermined: 'El acceso no está disponible y no se pudo determinar la causa. Puedes jugar gratis sin perder tu progreso.'
  }),
  'pt-BR': Object.freeze({
    'session-unavailable': `${EDITORIAL_GLOSSARY_PT_BR.unauthorized} Você não está autorizado a continuar agora. Você pode jogar grátis sem perder seu progresso.`,
    'service-unavailable': 'O serviço para adultos está temporariamente indisponível. Você pode jogar grátis sem perder seu progresso.',
    'rate-limited': `${EDITORIAL_GLOSSARY_PT_BR.rateLimited} Seu progresso local está salvo.`,
    connection: 'Não há conexão com o acesso. Você pode jogar grátis sem perder seu progresso.',
    undetermined: 'O acesso não está disponível e não foi possível determinar a causa. Você pode jogar grátis sem perder seu progresso.'
  }),
  'en-US': Object.freeze({
    'session-unavailable': `${EDITORIAL_GLOSSARY_EN_US.unauthorized} You are not authorized to continue now. You can play for free without losing your progress.`,
    'service-unavailable': 'The adult service is temporarily unavailable. You can play for free without losing your progress.',
    'rate-limited': `${EDITORIAL_GLOSSARY_EN_US.rateLimited} Your local progress is safe.`,
    connection: 'There is no connection to access. You can play for free without losing your progress.',
    undetermined: 'Access is unavailable and its cause could not be determined. You can play for free without losing your progress.'
  })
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

export function identityErrorMessage(error, { locale = 'es-419' } = {}) {
  const messages = MESSAGES[locale] || MESSAGES['es-419'];
  return messages[classifyIdentityFailure(error)];
}
