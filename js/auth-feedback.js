import { EDITORIAL_GLOSSARY_ES_419, EDITORIAL_GLOSSARY_PT_BR, EDITORIAL_GLOSSARY_EN_US } from './editorial-contract.js';

const MESSAGES = Object.freeze({
  'es-419': Object.freeze({
    401: EDITORIAL_GLOSSARY_ES_419.unauthorized.replace('.', '. Puedes jugar gratis o volver a iniciar sesión.'),
    403: `${EDITORIAL_GLOSSARY_ES_419.forbidden} Puedes jugar gratis sin perder tu progreso.`,
    423: 'El acceso infantil está temporalmente indisponible. Puedes jugar gratis sin perder tu progreso.',
    429: `${EDITORIAL_GLOSSARY_ES_419.rateLimited} Tu progreso local está a salvo.`
  }),
  'pt-BR': Object.freeze({
    401: `${EDITORIAL_GLOSSARY_PT_BR.unauthorized} Você pode jogar grátis ou entrar novamente.`,
    403: `${EDITORIAL_GLOSSARY_PT_BR.forbidden} Você pode jogar grátis sem perder seu progresso.`,
    423: 'O acesso infantil está temporariamente indisponível. Você pode jogar grátis sem perder seu progresso.',
    429: `${EDITORIAL_GLOSSARY_PT_BR.rateLimited} Seu progresso local está salvo.`
  }),
  'en-US': Object.freeze({
    401: `${EDITORIAL_GLOSSARY_EN_US.unauthorized} You can play for free or sign in again.`,
    403: `${EDITORIAL_GLOSSARY_EN_US.forbidden} You can play for free without losing your progress.`,
    423: 'Child access is temporarily unavailable. You can play for free without losing your progress.',
    429: `${EDITORIAL_GLOSSARY_EN_US.rateLimited} Your local progress is safe.`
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
  const status = Number(error?.status || 0);
  const messages = MESSAGES[locale] || MESSAGES['es-419'];
  if (messages[status]) return messages[status];
  if (locale === 'pt-BR' && (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || ''))) {
    return 'Não há conexão com o acesso. Você pode jogar grátis sem perder seu progresso.';
  }
  if (locale === 'pt-BR') return 'Não foi possível concluir o acesso. Tente novamente.';
  if (locale === 'en-US') {
    if (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || '')) return 'There is no connection to access. You can play for free without losing your progress.';
    return 'We could not complete access. You can play for free or try again.';
  }
  if (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || '')) {
    return 'No hay conexión con el acceso. Puedes jugar gratis sin perder tu progreso.';
  }
  return 'No se pudo completar el acceso. Puedes jugar gratis o reintentar.';
}
