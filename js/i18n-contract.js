/**
 * Contrato i18n único de Múltiplo.
 *
 * Este módulo solo valida/resuelve datos locales. No conoce fetch, TSV, audio
 * ni servicios remotos; `audio_id` es una referencia declarativa opcional.
 */

export const AUTHORIZED_LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);
export const LEGACY_ALIASES = Object.freeze({ es: 'es-419' });
export const LOCALE_LABELS = Object.freeze({ 'es-419': 'Español', 'pt-BR': 'Português (Brasil)', 'en-US': 'English' });
export const LOCALE_PREFERENCE_VERSION = 'v1';
export const LOCALE_PREFERENCE_PREFIX = 'multiplo_language_preference_v1_';
const COUNTRY_LOCALES = Object.freeze({
  BR: 'pt-BR', PT: 'pt-BR', AO: 'pt-BR', MZ: 'pt-BR',
  US: 'en-US', GB: 'en-US', IE: 'en-US', AU: 'en-US', NZ: 'en-US',
  CA: 'en-US', IN: 'en-US',
  ES: 'es-419', MX: 'es-419', CO: 'es-419', AR: 'es-419', CL: 'es-419',
  PE: 'es-419', VE: 'es-419', UY: 'es-419', EC: 'es-419', BO: 'es-419',
  PY: 'es-419', CR: 'es-419', PA: 'es-419', DO: 'es-419', GT: 'es-419',
  HN: 'es-419', NI: 'es-419', SV: 'es-419', CU: 'es-419', PR: 'es-419'
});
export const PARAMETER_TYPES = Object.freeze(['string', 'number', 'boolean']);
export const PLURAL_CATEGORIES = Object.freeze(['zero', 'one', 'two', 'few', 'many', 'other']);

const KEY_RE = /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)*$/;
const NAME_RE = /^[a-z][a-z0-9]*$/;
const SIMPLE_MARKER_RE = /\{([a-z][a-z0-9]*)\}/g;
const SOURCE_DEFAULT = 'catalogo-local';

export const CONTRACT_INVENTORY_KEYS = Object.freeze([
  'adventure.welcome', 'adventure.continue', 'adventure.hint',
  'adventure.multiplication.prompt', 'adventure.multiplication.pending', 'adventure.multiplication.retry', 'adventure.multiplication.correct', 'adventure.multiplication.options', 'adventure.support.hint.offer', 'adventure.support.hint.action', 'adventure.support.hint.aria', 'adventure.support.hint.text', 'adventure.support.hint.series', 'adventure.support.hint.patterns', 'adventure.support.hint.patterns.step', 'adventure.support.hint.memory', 'adventure.support.alternative.offer', 'adventure.support.alternative.action', 'adventure.support.alternative.aria', 'adventure.support.alternative.text', 'adventure.support.alternative.series', 'adventure.support.alternative.patterns', 'adventure.support.alternative.patterns.step', 'adventure.support.alternative.memory', 'adventure.support.keep.action',
  'adult.area', 'adult.chooseprofile', 'adult.familieslink',
  'adult.guest', 'adult.selectprofile', 'adult.profile.selected',
  'adult.profile.none', 'adult.session.expired', 'adult.access.denied',
  'adult.access.locked', 'adult.access.ratelimited', 'adult.access.network',
  'pwa.install', 'pwa.offline', 'accessibility.soundon', 'accessibility.soundoff',
  'accessibility.sound.status.on', 'accessibility.sound.status.off',
  'accessibility.repeat.explanation', 'accessibility.repeat.instruction',
  'accessibility.audio.fallback', 'accessibility.focus', 'errors.generic', 'errors.network', 'errors.unauthorized',
  'errors.forbidden', 'errors.locked', 'errors.ratelimited', 'offline.unavailable',
  'game.questionprogress', 'game.items', 'game.groups', 'game.operation', 'rewards.status', 'rewards.persistence.warning'
  , 'celebration.title', 'celebration.continue', 'wardrobe.title', 'wardrobe.equip', 'wardrobe.remove', 'wardrobe.empty', 'wardrobe.mute', 'editorial.audio.missing'
]);

const REQUEST_74_ES = [
  { key: 'celebration.title', locale: 'es-419', text: '¡Nuevo logro!', context: 'celebración', parameters: {}, audio_id: 'evento_premio_estrella' },
  { key: 'celebration.continue', locale: 'es-419', text: 'Continuar', context: 'celebración', parameters: {} },
  { key: 'wardrobe.title', locale: 'es-419', text: 'Vestuario de Fola', context: 'vestuario', parameters: {} },
  { key: 'wardrobe.equip', locale: 'es-419', text: 'Equipar', context: 'vestuario', parameters: {} },
  { key: 'wardrobe.remove', locale: 'es-419', text: 'Quitar', context: 'vestuario', parameters: {} },
  { key: 'wardrobe.empty', locale: 'es-419', text: 'Todavía no hay accesorios desbloqueados.', context: 'vestuario', parameters: {} },
  { key: 'wardrobe.mute', locale: 'es-419', text: 'Silenciar celebración', context: 'accesibilidad', parameters: {} },
  { key: 'editorial.audio.missing', locale: 'es-419', text: 'El audio no está disponible; puedes continuar leyendo.', context: 'diagnóstico', parameters: {} }
].map((entry) => Object.freeze(entry));

export const BASE_CATALOG = Object.freeze([
  { key: 'adventure.welcome', locale: 'es-419', text: '¡Hola! Soy Múltiplo', context: 'inicio', parameters: {} },
  { key: 'adventure.continue', locale: 'es-419', text: 'Continuar', context: 'aventura', parameters: {} },
  { key: 'adventure.hint', locale: 'es-419', text: 'Pista para seguir pensando', context: 'juego', parameters: {}, audio_id: 'evento_ofrecer_pista' },
  { key: 'adventure.multiplication.prompt', locale: 'es-419', text: 'Resuelve {a} × {b}.', context: 'aventura', parameters: { a: 'number', b: 'number' } },
  { key: 'adventure.multiplication.pending', locale: 'es-419', text: 'Elige una respuesta para continuar.', context: 'aventura', parameters: {} },
  { key: 'adventure.multiplication.retry', locale: 'es-419', text: 'Aún no. Inténtalo de nuevo.', context: 'aventura', parameters: {} },
  { key: 'adventure.multiplication.correct', locale: 'es-419', text: '¡Correcto! La respuesta es {answer}. Puedes continuar.', context: 'aventura', parameters: { answer: 'number' } },
  { key: 'adventure.multiplication.options', locale: 'es-419', text: 'Opciones de respuesta', context: 'accesibilidad', parameters: {} },
  { key: 'adventure.support.hint.offer', locale: 'es-419', text: 'Podemos mirar una pista para seguir pensando. Tú decides.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.action', locale: 'es-419', text: 'Ver pista', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.aria', locale: 'es-419', text: 'Ver pista voluntaria', context: 'accesibilidad', parameters: {} },
  { key: 'adventure.support.hint.text', locale: 'es-419', text: 'Piensa en grupos iguales y cuenta una cantidad cada vez.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.series', locale: 'es-419', text: 'Observa que la serie avanza de {step} en {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.hint.patterns', locale: 'es-419', text: 'Compara los términos consecutivos y busca qué cambia de uno al siguiente.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.patterns.step', locale: 'es-419', text: 'Observa que la serie avanza de {step} en {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.hint.memory', locale: 'es-419', text: 'Busca {paircount} parejas que representen la misma relación.', context: 'aventura', parameters: { paircount: 'number' } },
  { key: 'adventure.support.alternative.offer', locale: 'es-419', text: 'Podemos probar otra representación del mismo objetivo. Tú decides.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.alternative.action', locale: 'es-419', text: 'Probar otra representación', context: 'aventura', parameters: {} },
  { key: 'adventure.support.alternative.aria', locale: 'es-419', text: 'Probar una representación más fácil', context: 'accesibilidad', parameters: {} },
  { key: 'adventure.support.alternative.text', locale: 'es-419', text: 'Mira {groups} grupos iguales de {value}.', context: 'aventura', parameters: { groups: 'number', value: 'number' } },
  { key: 'adventure.support.alternative.series', locale: 'es-419', text: 'Mira los saltos iguales de {step} en {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.alternative.patterns', locale: 'es-419', text: 'Compara los términos consecutivos para encontrar la regla que se repite.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.alternative.patterns.step', locale: 'es-419', text: 'Mira los términos y busca la regla que se repite cada {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.alternative.memory', locale: 'es-419', text: 'Mira las {paircount} parejas relacionadas y vuelve a intentarlo.', context: 'aventura', parameters: { paircount: 'number' } },
  { key: 'adventure.support.keep.action', locale: 'es-419', text: 'Seguir con este ejercicio', context: 'aventura', parameters: {} },
  { key: 'adult.area', locale: 'es-419', text: 'Área para adultos', context: 'identidad', parameters: {} },
  { key: 'adult.chooseprofile', locale: 'es-419', text: 'Elige un perfil', context: 'identidad', parameters: {} },
  { key: 'adult.familieslink', locale: 'es-419', text: 'Más información para familias', context: 'identidad', parameters: {} },
  { key: 'adult.guest', locale: 'es-419', text: 'Jugar gratis', context: 'identidad', parameters: {} },
  { key: 'adult.selectprofile', locale: 'es-419', text: 'Elige un solo perfil para continuar.', context: 'identidad', parameters: {} },
  { key: 'adult.profile.selected', locale: 'es-419', text: 'Perfil seleccionado: {name}.', context: 'identidad', parameters: { name: 'string' } },
  { key: 'adult.profile.none', locale: 'es-419', text: 'No hay perfiles autorizados todavía. Puedes jugar gratis o consultar a tu familia.', context: 'identidad', parameters: {} },
  { key: 'adult.session.expired', locale: 'es-419', text: 'Tu sesión ya no está disponible. Puedes jugar gratis o volver a iniciar sesión.', context: 'identidad', parameters: {} },
  { key: 'adult.access.denied', locale: 'es-419', text: 'Este acceso no está autorizado. Puedes jugar gratis sin perder tu progreso.', context: 'identidad', parameters: {} },
  { key: 'adult.access.locked', locale: 'es-419', text: 'El acceso infantil está temporalmente indisponible. Puedes jugar gratis sin perder tu progreso.', context: 'identidad', parameters: {} },
  { key: 'adult.access.ratelimited', locale: 'es-419', text: 'Espera un momento antes de intentar de nuevo. Tu progreso local está a salvo.', context: 'identidad', parameters: {} },
  { key: 'adult.access.network', locale: 'es-419', text: 'No hay conexión con el acceso. Puedes jugar gratis sin perder tu progreso.', context: 'identidad', parameters: {} },
  { key: 'pwa.install', locale: 'es-419', text: 'Instalar Múltiplo', context: 'pwa', parameters: {} },
  { key: 'pwa.offline', locale: 'es-419', text: 'Puedes seguir jugando sin conexión', context: 'pwa', parameters: {} },
  { key: 'accessibility.soundon', locale: 'es-419', text: 'Silenciar sonido', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.soundoff', locale: 'es-419', text: 'Activar sonido', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.sound.status.on', locale: 'es-419', text: 'Sonido activado', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.sound.status.off', locale: 'es-419', text: 'Sonido silenciado', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.repeat.explanation', locale: 'es-419', text: 'Repetir explicación', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.repeat.instruction', locale: 'es-419', text: 'Repetir consigna', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.audio.fallback', locale: 'es-419', text: 'Puedes continuar leyendo el texto; el audio no está disponible.', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.focus', locale: 'es-419', text: 'El foco visible indica el control seleccionado.', context: 'accesibilidad', parameters: {} },
  { key: 'errors.generic', locale: 'es-419', text: 'Algo no salió bien. Inténtalo de nuevo.', context: 'errores', parameters: {} },
  { key: 'errors.network', locale: 'es-419', text: 'No hay conexión. Puedes continuar jugando localmente.', context: 'errores', parameters: {} },
  { key: 'errors.unauthorized', locale: 'es-419', text: 'Tu sesión ya no está disponible.', context: 'errores', parameters: {} },
  { key: 'errors.forbidden', locale: 'es-419', text: 'Este acceso no está autorizado.', context: 'errores', parameters: {} },
  { key: 'errors.locked', locale: 'es-419', text: 'El acceso está temporalmente bloqueado.', context: 'errores', parameters: {} },
  { key: 'errors.ratelimited', locale: 'es-419', text: 'Espera un momento antes de intentar de nuevo.', context: 'errores', parameters: {} },
  { key: 'offline.unavailable', locale: 'es-419', text: 'Este contenido no está disponible sin conexión.', context: 'offline', parameters: {} },
  { key: 'game.questionprogress', locale: 'es-419', text: 'Pregunta {current} de {total}', context: 'juego', parameters: { current: 'number', total: 'number' } },
  { key: 'game.items', locale: 'es-419', text: '{plural:count|one={count} objeto;other={count} objetos}', context: 'juego', parameters: { count: 'number' } },
  { key: 'game.groups', locale: 'es-419', text: '{count} grupos de {size}', context: 'matemática', parameters: { count: 'number', size: 'number' } },
  { key: 'game.operation', locale: 'es-419', text: '{a} × {b} = {a} grupos de {b}', context: 'matemática', parameters: { a: 'number', b: 'number' } },
  { key: 'rewards.status', locale: 'es-419', text: 'Logros guardados: {count}.', context: 'recompensas', parameters: { count: 'number' } },
  { key: 'rewards.persistence.warning', locale: 'es-419', text: 'El progreso de recompensas no se puede guardar ahora; puedes seguir jugando, pero la persistencia no está garantizada.', context: 'recompensas', parameters: {} },
  ...REQUEST_74_ES
].map((entry) => Object.freeze(entry)));

// Catálogo editorial completo de pt-BR para el inventario real de #62. Se
// mantiene junto al catálogo base para que resolver, cobertura y fallback
// compartan una sola fuente de claves.
export const PT_BR_CATALOG = Object.freeze([
  { key: 'adventure.welcome', locale: 'pt-BR', text: 'Olá! Eu sou Múltiplo', context: 'inicio', parameters: {} },
  { key: 'adventure.continue', locale: 'pt-BR', text: 'Continuar', context: 'aventura', parameters: {} },
  { key: 'adventure.hint', locale: 'pt-BR', text: 'Dica para continuar pensando', context: 'jogo', parameters: {}, audio_id: 'evento_oferecer_pista' },
  { key: 'adventure.multiplication.prompt', locale: 'pt-BR', text: 'Resolva {a} × {b}.', context: 'aventura', parameters: { a: 'number', b: 'number' } },
  { key: 'adventure.multiplication.pending', locale: 'pt-BR', text: 'Escolha uma resposta para continuar.', context: 'aventura', parameters: {} },
  { key: 'adventure.multiplication.retry', locale: 'pt-BR', text: 'Ainda não. Tente novamente.', context: 'aventura', parameters: {} },
  { key: 'adventure.multiplication.correct', locale: 'pt-BR', text: 'Correto! A resposta é {answer}. Você pode continuar.', context: 'aventura', parameters: { answer: 'number' } },
  { key: 'adventure.multiplication.options', locale: 'pt-BR', text: 'Opções de resposta', context: 'acessibilidade', parameters: {} },
  { key: 'adventure.support.hint.offer', locale: 'pt-BR', text: 'Podemos olhar uma dica para continuar pensando. Você decide.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.action', locale: 'pt-BR', text: 'Ver dica', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.aria', locale: 'pt-BR', text: 'Ver dica voluntária', context: 'acessibilidade', parameters: {} },
  { key: 'adventure.support.hint.text', locale: 'pt-BR', text: 'Pense em grupos iguais e conte uma quantidade de cada vez.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.series', locale: 'pt-BR', text: 'Observe que a série avança de {step} em {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.hint.patterns', locale: 'pt-BR', text: 'Compare os termos consecutivos e procure o que muda de um para o próximo.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.hint.patterns.step', locale: 'pt-BR', text: 'Observe que a série avança de {step} em {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.hint.memory', locale: 'pt-BR', text: 'Procure {paircount} pares que representem a mesma relação.', context: 'aventura', parameters: { paircount: 'number' } },
  { key: 'adventure.support.alternative.offer', locale: 'pt-BR', text: 'Podemos tentar outra representação do mesmo objetivo. Você decide.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.alternative.action', locale: 'pt-BR', text: 'Tentar outra representação', context: 'aventura', parameters: {} },
  { key: 'adventure.support.alternative.aria', locale: 'pt-BR', text: 'Tentar uma representação mais fácil', context: 'acessibilidade', parameters: {} },
  { key: 'adventure.support.alternative.text', locale: 'pt-BR', text: 'Veja {groups} grupos iguais de {value}.', context: 'aventura', parameters: { groups: 'number', value: 'number' } },
  { key: 'adventure.support.alternative.series', locale: 'pt-BR', text: 'Veja os saltos iguais de {step} em {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.alternative.patterns', locale: 'pt-BR', text: 'Compare os termos consecutivos para encontrar a regra que se repete.', context: 'aventura', parameters: {} },
  { key: 'adventure.support.alternative.patterns.step', locale: 'pt-BR', text: 'Veja os termos e procure a regra que se repete a cada {step}.', context: 'aventura', parameters: { step: 'number' } },
  { key: 'adventure.support.alternative.memory', locale: 'pt-BR', text: 'Veja os {paircount} pares relacionados e tente novamente.', context: 'aventura', parameters: { paircount: 'number' } },
  { key: 'adventure.support.keep.action', locale: 'pt-BR', text: 'Continuar neste exercício', context: 'aventura', parameters: {} },
  { key: 'adult.area', locale: 'pt-BR', text: 'Área para adultos', context: 'identidade', parameters: {} },
  { key: 'adult.chooseprofile', locale: 'pt-BR', text: 'Escolha um perfil', context: 'identidade', parameters: {} },
  { key: 'adult.familieslink', locale: 'pt-BR', text: 'Mais informações para famílias', context: 'identidade', parameters: {} },
  { key: 'adult.guest', locale: 'pt-BR', text: 'Jogar grátis', context: 'identidade', parameters: {} },
  { key: 'adult.selectprofile', locale: 'pt-BR', text: 'Escolha um único perfil para continuar.', context: 'identidade', parameters: {} },
  { key: 'adult.profile.selected', locale: 'pt-BR', text: 'Perfil selecionado: {name}.', context: 'identidade', parameters: { name: 'string' } },
  { key: 'adult.profile.none', locale: 'pt-BR', text: 'Ainda não há perfis autorizados. Você pode jogar grátis ou falar com sua família.', context: 'identidade', parameters: {} },
  { key: 'adult.session.expired', locale: 'pt-BR', text: 'Sua sessão não está mais disponível. Você pode jogar grátis ou entrar novamente.', context: 'identidade', parameters: {} },
  { key: 'adult.access.denied', locale: 'pt-BR', text: 'Este acesso não está autorizado. Você pode jogar grátis sem perder seu progresso.', context: 'identidade', parameters: {} },
  { key: 'adult.access.locked', locale: 'pt-BR', text: 'O acesso infantil está temporariamente indisponível. Você pode jogar grátis sem perder seu progresso.', context: 'identidade', parameters: {} },
  { key: 'adult.access.ratelimited', locale: 'pt-BR', text: 'Espere um pouco antes de tentar novamente. Seu progresso local está salvo.', context: 'identidade', parameters: {} },
  { key: 'adult.access.network', locale: 'pt-BR', text: 'Não foi possível conectar ao acesso. Você pode jogar grátis sem perder seu progresso.', context: 'identidade', parameters: {} },
  { key: 'pwa.install', locale: 'pt-BR', text: 'Instalar Múltiplo', context: 'pwa', parameters: {} },
  { key: 'pwa.offline', locale: 'pt-BR', text: 'Você pode continuar jogando sem conexão', context: 'pwa', parameters: {} },
  { key: 'accessibility.soundon', locale: 'pt-BR', text: 'Silenciar som', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.soundoff', locale: 'pt-BR', text: 'Ativar som', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.sound.status.on', locale: 'pt-BR', text: 'Som ativado', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.sound.status.off', locale: 'pt-BR', text: 'Som silenciado', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.repeat.explanation', locale: 'pt-BR', text: 'Repetir explicação', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.repeat.instruction', locale: 'pt-BR', text: 'Repetir instrução', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.audio.fallback', locale: 'pt-BR', text: 'Você pode continuar lendo o texto; o áudio não está disponível.', context: 'acessibilidade', parameters: {} },
  { key: 'accessibility.focus', locale: 'pt-BR', text: 'O foco visível indica o controle selecionado.', context: 'acessibilidade', parameters: {} },
  { key: 'errors.generic', locale: 'pt-BR', text: 'Algo não deu certo. Tente novamente.', context: 'erros', parameters: {} },
  { key: 'errors.network', locale: 'pt-BR', text: 'Não há conexão. Você pode continuar jogando localmente.', context: 'erros', parameters: {} },
  { key: 'errors.unauthorized', locale: 'pt-BR', text: 'Sua sessão não está mais disponível.', context: 'erros', parameters: {} },
  { key: 'errors.forbidden', locale: 'pt-BR', text: 'Este acesso não está autorizado.', context: 'erros', parameters: {} },
  { key: 'errors.locked', locale: 'pt-BR', text: 'O acesso está temporariamente bloqueado.', context: 'erros', parameters: {} },
  { key: 'errors.ratelimited', locale: 'pt-BR', text: 'Espere um pouco antes de tentar novamente.', context: 'erros', parameters: {} },
  { key: 'offline.unavailable', locale: 'pt-BR', text: 'Este conteúdo não está disponível sem conexão.', context: 'offline', parameters: {} },
  { key: 'game.questionprogress', locale: 'pt-BR', text: 'Pergunta {current} de {total}', context: 'jogo', parameters: { current: 'number', total: 'number' } },
  { key: 'game.items', locale: 'pt-BR', text: '{plural:count|one={count} objeto;other={count} objetos}', context: 'jogo', parameters: { count: 'number' } },
  { key: 'game.groups', locale: 'pt-BR', text: '{count} grupos de {size}', context: 'matemática', parameters: { count: 'number', size: 'number' } },
  { key: 'game.operation', locale: 'pt-BR', text: '{a} × {b} = {a} grupos de {b}', context: 'matemática', parameters: { a: 'number', b: 'number' } },
  { key: 'rewards.status', locale: 'pt-BR', text: 'Conquistas salvas: {count}.', context: 'recompensas', parameters: { count: 'number' } },
  { key: 'rewards.persistence.warning', locale: 'pt-BR', text: 'O progresso das conquistas não pode ser salvo agora; você pode continuar jogando, mas a persistência não está garantida.', context: 'recompensas', parameters: {} },
  ...REQUEST_74_ES.map((entry) => Object.freeze({ ...entry, locale: 'pt-BR', text: ({ 'celebration.title': 'Nova conquista!', 'celebration.continue': 'Continuar', 'wardrobe.title': 'Guarda-roupa da Fola', 'wardrobe.equip': 'Vestir', 'wardrobe.remove': 'Tirar', 'wardrobe.empty': 'Ainda não há acessórios desbloqueados.', 'wardrobe.mute': 'Silenciar celebração', 'editorial.audio.missing': 'O áudio não está disponível; você pode continuar lendo.' })[entry.key] }))
].map((entry) => Object.freeze(entry)));

// Catálogo editorial completo de English (US) para el inventario congelado de
// #62. El texto visible es independiente del guion editorial y del audio.
export const EN_US_CATALOG = Object.freeze([
  { key: 'adventure.welcome', locale: 'en-US', text: 'Hi! I am Múltiplo', context: 'inicio', parameters: {} },
  { key: 'adventure.continue', locale: 'en-US', text: 'Continue', context: 'aventura', parameters: {} },
  { key: 'adventure.hint', locale: 'en-US', text: 'A hint to keep thinking', context: 'juego', parameters: {}, audio_id: 'evento_ofrecer_pista' },
  { key: 'adventure.multiplication.prompt', locale: 'en-US', text: 'Solve {a} × {b}.', context: 'adventure', parameters: { a: 'number', b: 'number' } },
  { key: 'adventure.multiplication.pending', locale: 'en-US', text: 'Choose an answer to continue.', context: 'adventure', parameters: {} },
  { key: 'adventure.multiplication.retry', locale: 'en-US', text: 'Not yet. Try again.', context: 'adventure', parameters: {} },
  { key: 'adventure.multiplication.correct', locale: 'en-US', text: 'Correct! The answer is {answer}. You can continue.', context: 'adventure', parameters: { answer: 'number' } },
  { key: 'adventure.multiplication.options', locale: 'en-US', text: 'Answer options', context: 'accessibility', parameters: {} },
  { key: 'adventure.support.hint.offer', locale: 'en-US', text: 'We can look at a hint to keep thinking. You decide.', context: 'adventure', parameters: {} },
  { key: 'adventure.support.hint.action', locale: 'en-US', text: 'See a hint', context: 'adventure', parameters: {} },
  { key: 'adventure.support.hint.aria', locale: 'en-US', text: 'See a voluntary hint', context: 'accessibility', parameters: {} },
  { key: 'adventure.support.hint.text', locale: 'en-US', text: 'Think of equal groups and count one amount at a time.', context: 'adventure', parameters: {} },
  { key: 'adventure.support.hint.series', locale: 'en-US', text: 'Notice that the series moves by {step} each time.', context: 'adventure', parameters: { step: 'number' } },
  { key: 'adventure.support.hint.patterns', locale: 'en-US', text: 'Compare consecutive terms and look for what changes from one to the next.', context: 'adventure', parameters: {} },
  { key: 'adventure.support.hint.patterns.step', locale: 'en-US', text: 'Notice that the series moves by {step} each time.', context: 'adventure', parameters: { step: 'number' } },
  { key: 'adventure.support.hint.memory', locale: 'en-US', text: 'Look for {paircount} pairs that show the same relationship.', context: 'adventure', parameters: { paircount: 'number' } },
  { key: 'adventure.support.alternative.offer', locale: 'en-US', text: 'We can try another representation of the same goal. You decide.', context: 'adventure', parameters: {} },
  { key: 'adventure.support.alternative.action', locale: 'en-US', text: 'Try another representation', context: 'adventure', parameters: {} },
  { key: 'adventure.support.alternative.aria', locale: 'en-US', text: 'Try an easier representation', context: 'accessibility', parameters: {} },
  { key: 'adventure.support.alternative.text', locale: 'en-US', text: 'Look at {groups} equal groups of {value}.', context: 'adventure', parameters: { groups: 'number', value: 'number' } },
  { key: 'adventure.support.alternative.series', locale: 'en-US', text: 'Look at equal jumps of {step} each time.', context: 'adventure', parameters: { step: 'number' } },
  { key: 'adventure.support.alternative.patterns', locale: 'en-US', text: 'Compare consecutive terms to find the rule that repeats.', context: 'adventure', parameters: {} },
  { key: 'adventure.support.alternative.patterns.step', locale: 'en-US', text: 'Look at the terms and find the rule repeated every {step}.', context: 'adventure', parameters: { step: 'number' } },
  { key: 'adventure.support.alternative.memory', locale: 'en-US', text: 'Look at the {paircount} related pairs and try again.', context: 'adventure', parameters: { paircount: 'number' } },
  { key: 'adventure.support.keep.action', locale: 'en-US', text: 'Keep this exercise', context: 'adventure', parameters: {} },
  { key: 'adult.area', locale: 'en-US', text: 'Grown-up area', context: 'identidad', parameters: {} },
  { key: 'adult.chooseprofile', locale: 'en-US', text: 'Choose a profile', context: 'identidad', parameters: {} },
  { key: 'adult.familieslink', locale: 'en-US', text: 'More information for families', context: 'identidad', parameters: {} },
  { key: 'adult.guest', locale: 'en-US', text: 'Play for free', context: 'identidad', parameters: {} },
  { key: 'adult.selectprofile', locale: 'en-US', text: 'Choose one profile to continue.', context: 'identidad', parameters: {} },
  { key: 'adult.profile.selected', locale: 'en-US', text: 'Selected profile: {name}.', context: 'identidad', parameters: { name: 'string' } },
  { key: 'adult.profile.none', locale: 'en-US', text: 'There are no authorized profiles yet. You can play for free or ask your family.', context: 'identidad', parameters: {} },
  { key: 'adult.session.expired', locale: 'en-US', text: 'Your session is no longer available. You can play for free or sign in again.', context: 'identidad', parameters: {} },
  { key: 'adult.access.denied', locale: 'en-US', text: 'This access is not authorized. You can play for free without losing your progress.', context: 'identidad', parameters: {} },
  { key: 'adult.access.locked', locale: 'en-US', text: 'Child access is temporarily unavailable. You can play for free without losing your progress.', context: 'identidad', parameters: {} },
  { key: 'adult.access.ratelimited', locale: 'en-US', text: 'Wait a moment before trying again. Your local progress is safe.', context: 'identidad', parameters: {} },
  { key: 'adult.access.network', locale: 'en-US', text: 'We could not connect to access. You can play for free without losing your progress.', context: 'identidad', parameters: {} },
  { key: 'pwa.install', locale: 'en-US', text: 'Install Múltiplo', context: 'pwa', parameters: {} },
  { key: 'pwa.offline', locale: 'en-US', text: 'You can keep playing offline', context: 'pwa', parameters: {} },
  { key: 'accessibility.soundon', locale: 'en-US', text: 'Mute sound', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.soundoff', locale: 'en-US', text: 'Turn sound on', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.sound.status.on', locale: 'en-US', text: 'Sound on', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.sound.status.off', locale: 'en-US', text: 'Sound muted', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.repeat.explanation', locale: 'en-US', text: 'Repeat explanation', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.repeat.instruction', locale: 'en-US', text: 'Repeat instruction', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.audio.fallback', locale: 'en-US', text: 'You can continue reading the text; audio is unavailable.', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.focus', locale: 'en-US', text: 'The visible focus shows the selected control.', context: 'accesibilidad', parameters: {} },
  { key: 'errors.generic', locale: 'en-US', text: 'Something went wrong. Try again.', context: 'errores', parameters: {} },
  { key: 'errors.network', locale: 'en-US', text: 'There is no connection. You can keep playing locally.', context: 'errores', parameters: {} },
  { key: 'errors.unauthorized', locale: 'en-US', text: 'Your session is no longer available.', context: 'errores', parameters: {} },
  { key: 'errors.forbidden', locale: 'en-US', text: 'This access is not authorized.', context: 'errores', parameters: {} },
  { key: 'errors.locked', locale: 'en-US', text: 'Access is temporarily locked.', context: 'errores', parameters: {} },
  { key: 'errors.ratelimited', locale: 'en-US', text: 'Wait a moment before trying again.', context: 'errores', parameters: {} },
  { key: 'offline.unavailable', locale: 'en-US', text: 'This content is not available offline.', context: 'offline', parameters: {} },
  { key: 'game.questionprogress', locale: 'en-US', text: 'Question {current} of {total}', context: 'juego', parameters: { current: 'number', total: 'number' } },
  { key: 'game.items', locale: 'en-US', text: '{plural:count|one={count} object;other={count} objects}', context: 'juego', parameters: { count: 'number' } },
  { key: 'game.groups', locale: 'en-US', text: '{count} groups of {size}', context: 'matemática', parameters: { count: 'number', size: 'number' } },
  { key: 'game.operation', locale: 'en-US', text: '{a} × {b} = {a} groups of {b}', context: 'matemática', parameters: { a: 'number', b: 'number' } },
  { key: 'rewards.status', locale: 'en-US', text: 'Achievements saved: {count}.', context: 'rewards', parameters: { count: 'number' } },
  { key: 'rewards.persistence.warning', locale: 'en-US', text: 'Reward progress cannot be saved right now; you can keep playing, but persistence is not guaranteed.', context: 'rewards', parameters: {} },
  ...REQUEST_74_ES.map((entry) => Object.freeze({ ...entry, locale: 'en-US', text: ({ 'celebration.title': 'New achievement!', 'celebration.continue': 'Continue', 'wardrobe.title': "Fola's wardrobe", 'wardrobe.equip': 'Equip', 'wardrobe.remove': 'Remove', 'wardrobe.empty': 'No accessories unlocked yet.', 'wardrobe.mute': 'Mute celebration', 'editorial.audio.missing': 'Audio is unavailable; you can continue reading.' })[entry.key] }))
].map((entry) => Object.freeze(entry)));

export const CONTRACT_FIXTURES = Object.freeze({
  'es-419': BASE_CATALOG,
  'pt-BR': PT_BR_CATALOG,
  'en-US': EN_US_CATALOG
});

export function normalizeLocaleTag(value) {
  if (typeof value !== 'string') return null;
  const tag = value.trim().replaceAll('_', '-');
  if (!tag || !/^[A-Za-z]{2,3}(?:-[A-Za-z]{2}|-[0-9]{3})?$/.test(tag)) return null;
  const [language, region] = tag.split('-');
  const lower = language.toLowerCase();
  if (lower === 'es') return 'es-419';
  if (lower === 'pt') return region?.toUpperCase() === 'PT' ? 'pt-BR' : 'pt-BR';
  if (lower === 'en') return 'en-US';
  return null;
}

export function resolveLocale({ preference = null, browserLanguages = [], country = null, supportedLocales = AUTHORIZED_LOCALES } = {}) {
  const supported = new Set(Array.isArray(supportedLocales) ? supportedLocales : AUTHORIZED_LOCALES);
  const compatible = (value) => { const normalized = normalizeLocaleTag(value); return normalized && supported.has(normalized) ? normalized : null; };
  const explicit = compatible(preference);
  if (explicit) return explicit;
  for (const language of Array.isArray(browserLanguages) ? browserLanguages : []) {
    const match = compatible(language);
    if (match) return match;
  }
  if (typeof country === 'string') {
    const match = COUNTRY_LOCALES[country.trim().toUpperCase()];
    if (match && supported.has(match)) return match;
  }
  return supported.has('en-US') ? 'en-US' : AUTHORIZED_LOCALES.find((locale) => supported.has(locale)) || 'en-US';
}

export function preferenceKey(namespace = 'guest') {
  if (namespace === 'guest') return `${LOCALE_PREFERENCE_PREFIX}guest`;
  if (typeof namespace !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(namespace)) throw new TypeError('namespace de idioma inválido.');
  return `${LOCALE_PREFERENCE_PREFIX}profile:${namespace}`;
}

export function createLocalePreferenceStore({ storage = globalThis.localStorage, namespace = 'guest' } = {}) {
  const key = preferenceKey(namespace);
  let memory = null;
  const read = () => { try { const value = storage?.getItem?.(key); memory = value || memory; return memory; } catch (_) { return memory; } };
  const write = (locale) => { const normalized = normalizeLocaleTag(locale); if (!normalized) return false; memory = normalized; try { storage?.setItem?.(key, normalized); return true; } catch (_) { return false; } };
  return Object.freeze({ key, read, write, memory: () => memory });
}

function clone(value) {
  return typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function diagnostic({ key = '<sin-clave>', locale = '<sin-locale>', rule, origin = SOURCE_DEFAULT, message }) {
  return Object.freeze({ key, locale, rule, origin, message });
}

export class I18nContractError extends Error {
  constructor(errors) {
    super(`Contrato i18n inválido (${errors.length} error${errors.length === 1 ? '' : 'es'}).`);
    this.name = 'I18nContractError';
    this.errors = Object.freeze(errors);
  }
}

function addError(errors, entry, rule, message, origin) {
  errors.push(diagnostic({ key: entry?.key, locale: entry?.locale, rule, origin: origin || entry?.origin || SOURCE_DEFAULT, message }));
}

function validateParameters(entry, errors) {
  const parameters = entry.parameters;
  if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) {
    addError(errors, entry, 'parameters.object', 'parameters debe ser un objeto tipado');
    return {};
  }
  for (const [name, type] of Object.entries(parameters)) {
    if (!NAME_RE.test(name)) addError(errors, entry, 'parameter.name', `nombre de parámetro inválido: ${name}`);
    if (!PARAMETER_TYPES.includes(type)) addError(errors, entry, 'parameter.type', `tipo de parámetro inválido: ${type}`);
  }
  return parameters;
}

function markerNames(text, entry, errors) {
  const names = [];
  let remainder = text;
  let match;
  while ((match = SIMPLE_MARKER_RE.exec(text))) names.push(match[1]);
  remainder = remainder.replace(SIMPLE_MARKER_RE, '');
  if (/[{}]/.test(remainder)) addError(errors, entry, 'placeholder.grammar', 'marcador fuera de la gramática {nombre}');
  SIMPLE_MARKER_RE.lastIndex = 0;
  return names;
}

function pluralNames(text, entry, errors) {
  if (!text.startsWith('{plural:') || !text.endsWith('}')) return null;
  const body = text.slice(8, -1);
  const separator = body.indexOf('|');
  const pluralName = body.slice(0, separator);
  if (separator <= 0 || !NAME_RE.test(pluralName)) {
    addError(errors, entry, 'plural.grammar', 'nombre de plural inválido');
    return [];
  }
  const categories = [];
  const names = [pluralName];
  const branches = body.slice(separator + 1).split(';');
  for (const branch of branches) {
    const separator = branch.indexOf('=');
    if (separator <= 0) { addError(errors, entry, 'plural.grammar', 'rama de plural inválida'); continue; }
    const category = branch.slice(0, separator);
    const value = branch.slice(separator + 1);
    if (!PLURAL_CATEGORIES.includes(category)) addError(errors, entry, 'plural.category', `categoría no permitida: ${category}`);
    if (categories.includes(category)) addError(errors, entry, 'plural.unique', `categoría repetida: ${category}`);
    categories.push(category);
    if (!value) addError(errors, entry, 'plural.text', 'texto de plural inválido');
    names.push(...markerNames(value, entry, errors));
  }
  if (categories.filter((category) => category === 'other').length !== 1) addError(errors, entry, 'plural.other', 'el plural requiere exactamente una rama other');
  return names;
}

function renderText(text, parameters) {
  if (text.startsWith('{plural:') && text.endsWith('}')) {
    const body = text.slice(8, -1);
    const separator = body.indexOf('|');
    const name = body.slice(0, separator);
    const value = Number(parameters[name]);
    const branches = Object.fromEntries(body.slice(separator + 1).split(';').map((branch) => {
      const index = branch.indexOf('='); return [branch.slice(0, index), branch.slice(index + 1)];
    }));
    text = branches[value === 0 ? 'zero' : value === 1 ? 'one' : 'other'] || branches.other;
  }
  return text.replace(/\{([a-z][a-z0-9]*)\}/g, (_, name) => String(parameters[name] ?? `{${name}}`));
}

function validateText(entry, errors) {
  if (typeof entry.text !== 'string' || !entry.text) { addError(errors, entry, 'text.type', 'text debe ser texto no vacío'); return []; }
  if (entry.text.startsWith('{plural:')) {
    const names = pluralNames(entry.text, entry, errors);
    if (names === null) addError(errors, entry, 'plural.grammar', 'plural fuera de la sintaxis cerrada');
    return names || [];
  }
  if (entry.text.includes('{plural:')) addError(errors, entry, 'plural.grammar', 'el plural debe ocupar la entrada completa');
  return markerNames(entry.text, entry, errors);
}

export function validateCatalogs(catalogs, { origin = SOURCE_DEFAULT, requiredKeys = CONTRACT_INVENTORY_KEYS } = {}) {
  const errors = [];
  if (!catalogs || typeof catalogs !== 'object' || Array.isArray(catalogs)) {
    return { valid: false, errors: [diagnostic({ rule: 'catalog.object', origin, message: 'catalogs debe ser un objeto por locale' })], entries: [] };
  }
  const entries = [];
  for (const [catalogLocale, catalog] of Object.entries(catalogs)) {
    if (!AUTHORIZED_LOCALES.includes(catalogLocale)) {
      errors.push(diagnostic({ key: '<catálogo>', locale: catalogLocale, rule: 'locale.authorized', origin, message: 'locale no autorizado' }));
      continue;
    }
    if (!Array.isArray(catalog)) {
      errors.push(diagnostic({ key: '<catálogo>', locale: catalogLocale, rule: 'catalog.array', origin, message: 'el catálogo debe ser una lista' }));
      continue;
    }
    const seen = new Set();
    for (const entry of catalog) {
      const item = entry && typeof entry === 'object' ? entry : {};
      const locale = item.locale || catalogLocale;
      const validationEntry = { ...item, locale, origin };
      if (seen.has(item.key)) addError(errors, validationEntry, 'key.duplicate', 'clave duplicada', origin);
      seen.add(item.key);
      if (locale !== catalogLocale) addError(errors, validationEntry, 'locale.match', 'locale de entrada no coincide con el catálogo', origin);
      if (typeof item.key !== 'string' || !KEY_RE.test(item.key)) addError(errors, validationEntry, 'key.grammar', 'clave fuera de la gramática segmento(.segmento)*', origin);
      if (typeof item.context !== 'string' || !item.context) addError(errors, validationEntry, 'context.required', 'contexto requerido', origin);
      const parameters = validateParameters(validationEntry, errors);
      const names = validateText(validationEntry, errors);
      for (const name of names) {
        if (!Object.hasOwn(parameters, name)) addError(errors, validationEntry, 'parameter.declared', `marcador no declarado: ${name}`, origin);
      }
      if (names.some((name) => item.text?.startsWith('{plural:')) && parameters[names[0]] !== 'number') addError(errors, validationEntry, 'plural.numeric', 'el parámetro del plural debe ser numérico', origin);
      if (item.audio_id !== undefined && (typeof item.audio_id !== 'string' || !item.audio_id)) addError(errors, validationEntry, 'audio_id.optional', 'audio_id debe ser texto no vacío', origin);
      entries.push(Object.freeze({ ...clone(item), locale }));
    }
  }
  const byLocale = Object.groupBy ? Object.groupBy(entries, (entry) => entry.locale) : entries.reduce((groups, entry) => ((groups[entry.locale] ||= []).push(entry), groups), {});
  const completeness = Object.fromEntries(AUTHORIZED_LOCALES.map((locale) => [locale, errors.length === 0 && requiredKeys.every((key) => (byLocale[locale] || []).some((entry) => entry.key === key))]));
  return { valid: errors.length === 0, errors: Object.freeze(errors), entries: Object.freeze(entries), completeness: Object.freeze(completeness) };
}

export function assertValidCatalogs(catalogs, options) {
  const result = validateCatalogs(catalogs, options);
  if (!result.valid) throw new I18nContractError(result.errors);
  return result;
}

export function createI18nRuntime({ catalogs = CONTRACT_FIXTURES, language = 'es', preference = null, browserLanguages = [], country = null, origin = SOURCE_DEFAULT, requiredKeys = CONTRACT_INVENTORY_KEYS, onLanguageChange = () => {} } = {}) {
  const validation = assertValidCatalogs(catalogs, { origin, requiredKeys });
  const byLocale = new Map(validation.entries.map((entry) => [`${entry.locale}:${entry.key}`, entry]));
  const logicalLocale = resolveLocale({ preference: preference || language, browserLanguages, country });
  let currentLanguage = language;
  let currentLogicalLocale = logicalLocale;
  let currentEffectiveLocale = validation.completeness[logicalLocale] ? logicalLocale : (AUTHORIZED_LOCALES.find((locale) => validation.completeness[locale]) || null);
  const status = Object.freeze(Object.fromEntries(AUTHORIZED_LOCALES.map((locale) => [locale, Object.freeze({
    authorized: true,
    alias: false,
    assigned: locale === 'es-419',
    complete: validation.completeness[locale] === true,
    label: LOCALE_LABELS[locale]
  })])));
  const localeStatus = () => Object.freeze(Object.fromEntries(AUTHORIZED_LOCALES.map((locale) => [locale, Object.freeze({
    ...status[locale], enabled: locale === currentEffectiveLocale && status[locale].complete
  })])));
  const resolveRequestedLocale = (requested) => LEGACY_ALIASES[requested] || requested;
  const isEnabled = (requested) => {
    const locale = resolveRequestedLocale(requested);
    return status[locale]?.complete === true && locale === currentEffectiveLocale;
  };
  const translate = (key, parameters = {}, requested = currentEffectiveLocale) => {
    const locale = resolveRequestedLocale(requested);
    const entry = isEnabled(requested) ? byLocale.get(`${locale}:${key}`) : undefined;
    if (!entry) return undefined;
    return renderText(entry.text, parameters);
  };
  return Object.freeze({
    language: () => currentLanguage,
    logicalLocale: () => currentLogicalLocale,
    effectiveLocale: () => currentEffectiveLocale,
    localeState: () => ({ logical: currentLogicalLocale, effective: currentEffectiveLocale, complete: status[currentLogicalLocale]?.complete === true }),
    setLanguage: (next) => {
      const normalized = normalizeLocaleTag(next);
      if (!normalized || !status[normalized]?.complete) return false;
      const previous = { logical: currentLogicalLocale, effective: currentEffectiveLocale };
      currentLanguage = next === 'es-419' ? 'es' : next;
      currentLogicalLocale = normalized;
      currentEffectiveLocale = normalized;
      onLanguageChange(Object.freeze({ previous, logical: currentLogicalLocale, effective: currentEffectiveLocale, source: 'manual' }));
      return true;
    },
    setLogicalPreference: (next) => { const normalized = normalizeLocaleTag(next); if (!normalized) return false; currentLogicalLocale = normalized; if (status[normalized]?.complete) currentEffectiveLocale = normalized; return true; },
    resolveLocale: resolveRequestedLocale,
    isEnabled,
    locales: localeStatus,
    get: (key, requested = currentLanguage) => byLocale.get(`${resolveRequestedLocale(requested)}:${key}`),
    t: translate,
    fallback: (key, text, requested = currentEffectiveLocale) => translate(key, {}, requested) ?? text
  });
}

export function createLanguageSelectorModel({ runtime, onSelect = () => {} } = {}) {
  if (!runtime) throw new TypeError('runtime i18n requerido.');
  return Object.freeze(AUTHORIZED_LOCALES.map((locale) => Object.freeze({
    locale, label: LOCALE_LABELS[locale], complete: runtime.locales()[locale].complete,
    enabled: runtime.locales()[locale].complete, selected: runtime.effectiveLocale() === locale,
    disabled: !runtime.locales()[locale].complete,
    activate: () => runtime.locales()[locale].complete ? (onSelect(locale), runtime.setLanguage(locale)) : false
  })));
}

export function renderLanguageSelector(container, { runtime, onSelect = () => {} } = {}) {
  if (!container) return null;
  const model = createLanguageSelectorModel({ runtime, onSelect });
  container.replaceChildren();
  const label = document.createElement('label');
  label.className = 'language-selector-label';
  label.textContent = 'Idioma';
  const select = document.createElement('select');
  select.className = 'language-selector';
  select.setAttribute('aria-label', 'Seleccionar idioma');
  for (const option of model) {
    const node = document.createElement('option');
    node.value = option.locale; node.textContent = option.label; node.disabled = option.disabled; node.selected = option.selected;
    if (option.disabled) node.setAttribute('aria-label', `${option.label}, próximamente`);
    select.append(node);
  }
  select.addEventListener('change', () => {
    const next = select.value;
    if (!runtime.setLanguage(next)) select.value = runtime.effectiveLocale();
    else onSelect(next);
  });
  label.append(select); container.append(label);
  return select;
}
