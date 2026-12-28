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

const REQUEST_159_ADVENTURE_ENTRIES = [
  { key: 'cover.play', context: 'inicio', parameters: {}, es: 'Jugar', pt: 'Jogar', en: 'Play' },
  { key: 'worldmap.title', context: 'inicio', parameters: {}, es: 'Mapa de mundos', pt: 'Mapa dos mundos', en: 'World map' },
  { key: 'worldmap.apple.completed', context: 'inicio', parameters: {}, es: 'Completado', pt: 'Concluído', en: 'Completed' },
  { key: 'worldmap.wheels', context: 'inicio', parameters: {}, es: 'Mundo Ruedas', pt: 'Mundo Rodas', en: 'Wheel World' },
  { key: 'worldmap.apple', context: 'inicio', parameters: {}, es: 'Mundo Manzana', pt: 'Mundo Maçã', en: 'Apple World' },
  // Bienvenida y regreso infantil
  { key: 'adventure.welcome.subtitle', context: 'inicio', parameters: {}, es: '¡Qué alegría jugar contigo!', pt: 'Que alegria jogar com você!', en: 'So happy to play with you!' },
  { key: 'adventure.welcome.returning.title', context: 'inicio', parameters: {}, es: '¡Qué bueno verte de nuevo!', pt: 'Que bom ver você de novo!', en: 'Good to see you again!' },
  { key: 'adventure.welcome.returning.subtitle', context: 'inicio', parameters: {}, es: '¿Jugamos otra ronda?', pt: 'Vamos jogar outra rodada?', en: 'Shall we play another round?' },
  { key: 'adventure.welcome.returning.spoken', context: 'inicio', parameters: {}, es: '¡Qué bueno verte de nuevo! ¿Jugamos otra ronda?', pt: 'Que bom ver você de novo! Vamos jogar outra rodada?', en: 'Good to see you again! Shall we play another round?' },
  { key: 'adventure.welcome.spoken', context: 'inicio', parameters: {}, es: '¡Hola! Soy Múltiplo. ¡Qué alegría jugar contigo!', pt: 'Olá! Eu sou o Múltiplo. Que alegria jogar com você!', en: 'Hi! I am Múltiplo. So happy to play with you!' },
  { key: 'adventure.start.action', context: 'inicio', parameters: {}, es: 'Nueva aventura', pt: 'Nova aventura', en: 'New adventure' },
  { key: 'adventure.mascot.ready', context: 'inicio', parameters: {}, es: 'Lista', pt: 'Pronta', en: 'Ready' },
  { key: 'home.entry.preparing', context: 'inicio', parameters: {}, es: 'Estamos preparando el juego…', pt: 'Estamos preparando o jogo…', en: 'We are getting the game ready…' },
  { key: 'home.entry.ready', context: 'inicio', parameters: {}, es: 'El juego está listo para empezar.', pt: 'O jogo está pronto para começar.', en: 'The game is ready to start.' },

  // Encabezado, fases, salida y recuperación de Aventura
  { key: 'adventure.section.tag', context: 'aventura', parameters: {}, es: 'Aventura', pt: 'Aventura', en: 'Adventure' },
  { key: 'adventure.heading', context: 'aventura', parameters: {}, es: 'Seguimos juntos', pt: 'Seguimos juntos', en: 'Let us keep going together' },
  { key: 'adventure.guidance.default', context: 'aventura', parameters: {}, es: 'Vamos paso a paso. Puedes continuar o volver después.', pt: 'Vamos passo a passo. Você pode continuar ou voltar depois.', en: 'Let us go step by step. You can continue or come back later.' },
  { key: 'adventure.phase.warming', context: 'aventura', parameters: {}, es: 'Calentamiento', pt: 'Aquecimento', en: 'Warm-up' },
  { key: 'adventure.phase.practice', context: 'aventura', parameters: {}, es: 'Entrenamiento', pt: 'Treinamento', en: 'Practice' },
  { key: 'adventure.phase.closing', context: 'aventura', parameters: {}, es: 'Estiramiento', pt: 'Alongamento', en: 'Wrap-up' },
  { key: 'adventure.skip.action', context: 'aventura', parameters: {}, es: 'Omitir reto', pt: 'Pular desafio', en: 'Skip challenge' },
  { key: 'adventure.exit.action', context: 'aventura', parameters: {}, es: 'Volver después', pt: 'Voltar depois', en: 'Come back later' },
  { key: 'adventure.exit.interrupted', context: 'aventura', parameters: {}, es: 'Tu partida quedó lista para volver luego, sin castigo.', pt: 'Sua partida ficou pronta para voltar depois, sem punição.', en: 'Your game is saved so you can come back later, with no penalty.' },
  { key: 'adventure.empty', context: 'aventura', parameters: {}, es: 'Preparamos una aventura nueva.', pt: 'Preparamos uma nova aventura.', en: 'We are preparing a new adventure.' },
  { key: 'adventure.recovery.invalid', context: 'aventura', parameters: {}, es: 'No pudimos continuar esta actividad con seguridad. Conservamos tu plan y tu progreso válido.', pt: 'Não foi possível continuar esta atividade com segurança. Mantivemos seu plano e seu progresso válido.', en: 'We could not safely continue this activity. We kept your plan and valid progress.' },
  { key: 'adventure.recovery.safe', context: 'aventura', parameters: {}, es: 'Iniciar actividad segura', pt: 'Iniciar atividade segura', en: 'Start safe activity' },
  { key: 'adventure.safeexit.hint', context: 'aventura', parameters: {}, es: 'Usa “Volver después” para salir sin registrar una respuesta.', pt: 'Use “Voltar depois” para sair sem registrar uma resposta.', en: 'Use “Come back later” to exit without recording an answer.' },
  { key: 'adventure.unavailable', context: 'aventura', parameters: {}, es: 'Esta actividad no está disponible ahora. Conservamos tu progreso; puedes volver después.', pt: 'Esta atividade não está disponível agora. Mantivemos seu progresso; você pode voltar depois.', en: 'This activity is not available right now. We kept your progress; you can come back later.' },

  // Reto opcional y ayuda de reto
  { key: 'adventure.challenge.offer', context: 'aventura', parameters: {}, es: '¡Encontramos un reto! ¿Quieres probarlo?', pt: 'Encontramos um desafio! Quer tentar?', en: 'We found a challenge! Want to try it?' },
  { key: 'adventure.challenge.prompt', context: 'aventura', parameters: { objective: 'string' }, es: 'Reto opcional: {objective}. Puedes omitirlo sin penalización.', pt: 'Desafio opcional: {objective}. Você pode pular sem penalidade.', en: 'Optional challenge: {objective}. You can skip it with no penalty.' },
  { key: 'adventure.challenge.complete', context: 'aventura', parameters: {}, es: '¡Terminaste el reto!', pt: 'Você terminou o desafio!', en: 'You finished the challenge!' },
  { key: 'adventure.challenge.help.action', context: 'aventura', parameters: {}, es: 'Pedir ayuda', pt: 'Pedir ajuda', en: 'Ask for help' },
  { key: 'adventure.challenge.help.aria', context: 'accesibilidad', parameters: {}, es: 'Pedir ayuda para el reto opcional', pt: 'Pedir ajuda para o desafio opcional', en: 'Ask for help with the optional challenge' },
  { key: 'adventure.challenge.help.text', context: 'aventura', parameters: {}, es: 'Puedes mirar la operación y probar una respuesta. Si quieres, también puedes omitir el reto.', pt: 'Você pode olhar a operação e tentar uma resposta. Se quiser, também pode pular o desafio.', en: 'You can look at the operation and try an answer. If you want, you can also skip the challenge.' },

  // Multiplicación B07 / B10 y soporte gradual
  { key: 'adventure.b10.grade.label', context: 'aventura', parameters: { grade: 'string' }, es: 'Grado: {grade}.', pt: 'Nível: {grade}.', en: 'Level: {grade}.' },
  { key: 'adventure.grade.visual', context: 'aventura', parameters: {}, es: 'exploración visual', pt: 'exploração visual', en: 'visual exploration' },
  { key: 'adventure.grade.supported', context: 'aventura', parameters: {}, es: 'resolución con apoyo', pt: 'resolução com apoio', en: 'guided solving' },
  { key: 'adventure.grade.independent', context: 'aventura', parameters: {}, es: 'autónoma', pt: 'autônoma', en: 'independent' },
  { key: 'adventure.b10.guidance.visual', context: 'aventura', parameters: {}, es: 'Mira la representación completa y descubre el objetivo.', pt: 'Olhe a representação completa e descubra o objetivo.', en: 'Look at the full representation and find the goal.' },
  { key: 'adventure.b10.guidance.supported', context: 'aventura', parameters: {}, es: 'Puedes pedir una pista para completar la representación.', pt: 'Você pode pedir uma dica para completar a representação.', en: 'You can ask for a hint to complete the representation.' },
  { key: 'adventure.b10.guidance.independent', context: 'aventura', parameters: {}, es: 'Resuelve el objetivo con tus propias estrategias.', pt: 'Resolva o objetivo com suas próprias estratégias.', en: 'Solve the goal using your own strategies.' },
  { key: 'adventure.b10.representation.complete', context: 'aventura', parameters: {}, es: 'Representación visible completa.', pt: 'Representação visível completa.', en: 'Full visible representation.' },
  { key: 'adventure.b10.representation.incomplete', context: 'aventura', parameters: {}, es: 'Representación visible incompleta.', pt: 'Representação visível incompleta.', en: 'Incomplete visible representation.' },
  { key: 'adventure.b10.representation.none', context: 'aventura', parameters: {}, es: 'Sin representación ni pista inicial.', pt: 'Sem representação nem dica inicial.', en: 'No initial representation or hint.' },
  { key: 'adventure.b10.groups.aria', context: 'accesibilidad', parameters: {}, es: 'Representación matemática de grupos', pt: 'Representação matemática de grupos', en: 'Mathematical representation of groups' },
  { key: 'adventure.b10.hint.button', context: 'aventura', parameters: {}, es: 'Pedir pista', pt: 'Pedir dica', en: 'Ask for hint' },
  { key: 'adventure.b10.hint.aria', context: 'accesibilidad', parameters: {}, es: 'Pedir pista voluntaria', pt: 'Pedir dica voluntária', en: 'Ask for a voluntary hint' },
  { key: 'adventure.b10.hint.groups', context: 'aventura', parameters: { groups: 'number', value: 'number' }, es: 'Pista: piensa en {groups} grupos de {value}.', pt: 'Dica: pense em {groups} grupos de {value}.', en: 'Hint: think of {groups} groups of {value}.' },
  { key: 'adventure.b10.hint.fallback', context: 'aventura', parameters: {}, es: 'Puedes mirar una representación de apoyo.', pt: 'Você pode olhar uma representação de apoio.', en: 'You can look at a support representation.' },
  { key: 'adventure.b10.multiplication.product', context: 'aventura', parameters: { product: 'number' }, es: 'Encuentra la operación que representa {product}.', pt: 'Encontre a operação que representa {product}.', en: 'Find the operation that represents {product}.' },
  { key: 'adventure.b10.multiplication.groups', context: 'aventura', parameters: {}, es: 'Relaciona los grupos con su expresión.', pt: 'Relacione os grupos à sua expressão.', en: 'Match the groups to their expression.' },
  { key: 'adventure.b10.group.item', context: 'aventura', parameters: { index: 'number', items: 'number' }, es: 'Grupo {index}: {items}', pt: 'Grupo {index}: {items}', en: 'Group {index}: {items}' },
  { key: 'adventure.b10.distractors.aria', context: 'accesibilidad', parameters: {}, es: 'Opciones para explorar', pt: 'Opções para explorar', en: 'Options to explore' },
  { key: 'adventure.b10.distractor.aria', context: 'accesibilidad', parameters: { value: 'number' }, es: 'Opción {value}', pt: 'Opção {value}', en: 'Option {value}' },
  { key: 'adventure.b07.options.aria', context: 'accesibilidad', parameters: {}, es: 'Opciones de representación', pt: 'Opções de representação', en: 'Representation options' },
  { key: 'adventure.b07.option.aria', context: 'accesibilidad', parameters: { expression: 'string' }, es: 'Elegir {expression}', pt: 'Escolher {expression}', en: 'Choose {expression}' },
  { key: 'adventure.b07.accessible.alternative', context: 'accesibilidad', parameters: {}, es: 'Selecciona una opción con clic, toque o teclado; no necesitas arrastrar objetos.', pt: 'Selecione uma opção com clique, toque ou teclado; não precisa arrastar objetos.', en: 'Select an option with click, touch, or keyboard; you do not need to drag objects.' },
  { key: 'adventure.b07.feedback.correct', context: 'aventura', parameters: { expression: 'string', a: 'number', b: 'number' }, es: '¡Muy bien! {expression} representa {a} grupos de {b}.', pt: 'Muito bem! {expression} representa {a} grupos de {b}.', en: 'Great job! {expression} represents {a} groups of {b}.' },
  { key: 'adventure.b07.feedback.incorrect', context: 'aventura', parameters: {}, es: 'Aún no. Mira cuántos grupos hay y cuántos elementos tiene cada grupo.', pt: 'Ainda não. Olhe quantos grupos há e quantos elementos cada grupo tem.', en: 'Not yet. Look at how many groups there are and how many items are in each group.' },
  { key: 'adventure.support.alternative.aria.objective', context: 'accesibilidad', parameters: { objective: 'string' }, es: 'Representación alternativa de {objective}', pt: 'Representação alternativa de {objective}', en: 'Alternative representation of {objective}' },
  { key: 'adventure.support.alternative.objective.default', context: 'accesibilidad', parameters: {}, es: 'este objetivo', pt: 'este objetivo', en: 'this goal' },

  // Series y conteo
  { key: 'adventure.series.prompt.ascending', context: 'aventura', parameters: {}, es: 'Completa la serie', pt: 'Complete a sequência', en: 'Complete the sequence' },
  { key: 'adventure.series.prompt.descending', context: 'aventura', parameters: {}, es: 'Ordena de mayor a menor', pt: 'Ordene do maior para o menor', en: 'Order from greatest to least' },
  { key: 'adventure.series.aria.ascending', context: 'accesibilidad', parameters: {}, es: 'Serie para completar', pt: 'Sequência para completar', en: 'Sequence to complete' },
  { key: 'adventure.series.aria.descending', context: 'accesibilidad', parameters: {}, es: 'Términos para ordenar', pt: 'Termos para ordenar', en: 'Terms to order' },
  { key: 'adventure.series.options.aria', context: 'accesibilidad', parameters: { position: 'number' }, es: 'Opciones para la posición {position}', pt: 'Opções para a posição {position}', en: 'Options for position {position}' },
  { key: 'adventure.series.option.aria', context: 'accesibilidad', parameters: { value: 'number' }, es: 'Elegir {value}', pt: 'Escolher {value}', en: 'Choose {value}' },
  { key: 'adventure.series.term.aria', context: 'accesibilidad', parameters: { position: 'number', term: 'number' }, es: 'Término {position}: {term}', pt: 'Termo {position}: {term}', en: 'Term {position}: {term}' },
  { key: 'adventure.series.orderterm.aria', context: 'accesibilidad', parameters: { term: 'number', position: 'number' }, es: 'Término {term} en posición {position}', pt: 'Termo {term} na posição {position}', en: 'Term {term} at position {position}' },
  { key: 'adventure.series.move.left', context: 'accesibilidad', parameters: { term: 'number' }, es: 'Mover a la izquierda: {term}', pt: 'Mover para a esquerda: {term}', en: 'Move left: {term}' },
  { key: 'adventure.series.move.right', context: 'accesibilidad', parameters: { term: 'number' }, es: 'Mover a la derecha: {term}', pt: 'Mover para a direita: {term}', en: 'Move right: {term}' },
  { key: 'adventure.series.check', context: 'aventura', parameters: {}, es: 'Comprobar serie', pt: 'Verificar sequência', en: 'Check sequence' },
  { key: 'adventure.series.retry', context: 'aventura', parameters: {}, es: 'Aún no. Conservamos tu intento para que puedas corregirlo.', pt: 'Ainda não. Mantivemos sua tentativa para que você possa corrigir.', en: 'Not yet. We kept your attempt so you can fix it.' },
  { key: 'adventure.series.correct', context: 'aventura', parameters: {}, es: '¡Correcto! Puedes continuar.', pt: 'Correto! Você pode continuar.', en: 'Correct! You can continue.' },
  { key: 'adventure.series.pending', context: 'aventura', parameters: {}, es: 'Completa o ordena la serie y compruébala.', pt: 'Complete ou ordene a sequência e verifique.', en: 'Complete or order the sequence and check it.' },

  // Patrones
  { key: 'adventure.patterns.prompt.rule', context: 'aventura', parameters: {}, es: '¿Qué regla sigue el patrón?', pt: 'Qual regra segue o padrão?', en: 'What rule does the pattern follow?' },
  { key: 'adventure.patterns.prompt.continue', context: 'aventura', parameters: {}, es: 'Continúa el patrón.', pt: 'Continue o padrão.', en: 'Continue the pattern.' },
  { key: 'adventure.patterns.prompt.gap', context: 'aventura', parameters: {}, es: 'Completa el hueco interior.', pt: 'Complete o espaço vazio.', en: 'Fill in the missing spot.' },
  { key: 'adventure.patterns.aria', context: 'accesibilidad', parameters: {}, es: 'Patrón matemático', pt: 'Padrão matemático', en: 'Math pattern' },
  { key: 'adventure.patterns.options.rule', context: 'accesibilidad', parameters: {}, es: 'Reglas posibles', pt: 'Regras possíveis', en: 'Possible rules' },
  { key: 'adventure.patterns.options.term', context: 'accesibilidad', parameters: {}, es: 'Términos posibles', pt: 'Termos possíveis', en: 'Possible terms' },
  { key: 'adventure.patterns.option.rule', context: 'accesibilidad', parameters: { value: 'string' }, es: 'Elegir regla {value}', pt: 'Escolher regra {value}', en: 'Choose rule {value}' },
  { key: 'adventure.patterns.option.term', context: 'accesibilidad', parameters: { value: 'number' }, es: 'Elegir término {value}', pt: 'Escolher termo {value}', en: 'Choose term {value}' },
  { key: 'adventure.patterns.retry', context: 'aventura', parameters: {}, es: 'Aún no. Conservamos el patrón para que puedas corregirlo.', pt: 'Ainda não. Mantivemos o padrão para que você possa corrigir.', en: 'Not yet. We kept the pattern so you can fix it.' },
  { key: 'adventure.patterns.correct.rule', context: 'aventura', parameters: { rule: 'string' }, es: '¡Correcto! La regla es {rule}.', pt: 'Correto! A regra é {rule}.', en: 'Correct! The rule is {rule}.' },
  { key: 'adventure.patterns.correct.step', context: 'aventura', parameters: { step: 'number' }, es: '¡Correcto! Cada término aumenta {step}.', pt: 'Correto! Cada termo aumenta {step}.', en: 'Correct! Each term increases by {step}.' },
  { key: 'adventure.patterns.pending', context: 'aventura', parameters: {}, es: 'Elige una opción para continuar.', pt: 'Escolha uma opção para continuar.', en: 'Choose an option to continue.' },

  // Sumas repetidas
  { key: 'adventure.repeatedsum.prompt.complete', context: 'aventura', parameters: {}, es: 'Completa el sumando que falta.', pt: 'Complete a parcela que falta.', en: 'Fill in the missing addend.' },
  { key: 'adventure.repeatedsum.prompt.build', context: 'aventura', parameters: { groups: 'number' }, es: 'Construye una suma con {groups} términos iguales.', pt: 'Monte uma soma com {groups} termos iguais.', en: 'Build an addition with {groups} equal terms.' },
  { key: 'adventure.repeatedsum.prompt.match', context: 'aventura', parameters: {}, es: 'Asocia la suma repetida con su producto.', pt: 'Associe a soma repetida ao seu produto.', en: 'Match the repeated addition to its product.' },
  { key: 'adventure.repeatedsum.build.target', context: 'aventura', parameters: { groups: 'number', total: 'number' }, es: 'Construye una suma de {groups} términos iguales que dé {total}.', pt: 'Monte uma soma de {groups} termos iguais que dê {total}.', en: 'Build an addition of {groups} equal terms that equals {total}.' },
  { key: 'adventure.repeatedsum.options.aria', context: 'accesibilidad', parameters: {}, es: 'Opciones de suma repetida', pt: 'Opções de soma repetida', en: 'Repeated addition options' },
  { key: 'adventure.repeatedsum.add', context: 'aventura', parameters: { value: 'number' }, es: 'Añadir {value}', pt: 'Adicionar {value}', en: 'Add {value}' },
  { key: 'adventure.repeatedsum.remove', context: 'aventura', parameters: {}, es: 'Quitar último', pt: 'Remover último', en: 'Remove last' },
  { key: 'adventure.repeatedsum.check', context: 'aventura', parameters: {}, es: 'Comprobar suma', pt: 'Verificar soma', en: 'Check sum' },
  { key: 'adventure.repeatedsum.retry.build', context: 'aventura', parameters: { groups: 'number', value: 'number' }, es: 'Necesitas {groups} términos iguales de {value}.', pt: 'Você precisa de {groups} termos iguais de {value}.', en: 'You need {groups} equal terms of {value}.' },
  { key: 'adventure.repeatedsum.retry.other', context: 'aventura', parameters: {}, es: 'Aún no. Conservamos tu representación para que puedas corregirla.', pt: 'Ainda não. Mantivemos sua representação para que você possa corrigir.', en: 'Not yet. We kept your representation so you can fix it.' },
  { key: 'adventure.repeatedsum.correct', context: 'aventura', parameters: { explanation: 'string' }, es: '¡Correcto! {explanation}', pt: 'Correto! {explanation}', en: 'Correct! {explanation}' },
  { key: 'adventure.repeatedsum.explanation', context: 'aventura', parameters: { groups: 'number', value: 'number', sum: 'string', total: 'number' }, es: 'Son {groups} grupos de {value}. {sum} = {total}.', pt: 'São {groups} grupos de {value}. {sum} = {total}.', en: 'That is {groups} groups of {value}. {sum} = {total}.' },
  { key: 'adventure.repeatedsum.pending', context: 'aventura', parameters: {}, es: 'Elige o construye la representación y compruébala.', pt: 'Escolha ou monte a representação e verifique.', en: 'Choose or build the representation and check it.' },

  // Agrupaciones
  { key: 'adventure.grouping.target.redistribute', context: 'aventura', parameters: { total: 'number', groups: 'number', size: 'number' }, es: 'Redistribuye {total} elementos en {groups} grupos iguales de {size}.', pt: 'Redistribua {total} elementos em {groups} grupos iguais de {size}.', en: 'Redistribute {total} items into {groups} equal groups of {size}.' },
  { key: 'adventure.grouping.target.complete', context: 'aventura', parameters: { groups: 'number', size: 'number' }, es: 'Completa {groups} grupos de {size}.', pt: 'Complete {groups} grupos de {size}.', en: 'Complete {groups} groups of {size}.' },
  { key: 'adventure.grouping.target.build', context: 'aventura', parameters: { groups: 'number', size: 'number' }, es: 'Construye {groups} grupos de {size}.', pt: 'Monte {groups} grupos de {size}.', en: 'Build {groups} groups of {size}.' },
  { key: 'adventure.grouping.controls.aria', context: 'accesibilidad', parameters: {}, es: 'Controles de agrupaciones', pt: 'Controles de agrupamentos', en: 'Grouping controls' },
  { key: 'adventure.grouping.selected', context: 'aventura', parameters: { index: 'number' }, es: 'Grupo {index} seleccionado', pt: 'Grupo {index} selecionado', en: 'Group {index} selected' },
  { key: 'adventure.grouping.select.aria', context: 'accesibilidad', parameters: {}, es: 'Seleccionar grupo', pt: 'Selecionar grupo', en: 'Select group' },
  { key: 'adventure.grouping.group.label', context: 'aventura', parameters: { index: 'number' }, es: 'Grupo {index}', pt: 'Grupo {index}', en: 'Group {index}' },
  { key: 'adventure.grouping.item.remove', context: 'aventura', parameters: {}, es: 'Quitar manzana', pt: 'Remover maçã', en: 'Remove apple' },
  { key: 'adventure.grouping.item.add', context: 'aventura', parameters: {}, es: 'Añadir manzana', pt: 'Adicionar maçã', en: 'Add apple' },
  { key: 'adventure.grouping.transfer.aria', context: 'accesibilidad', parameters: {}, es: 'Grupo de destino', pt: 'Grupo de destino', en: 'Target group' },
  { key: 'adventure.grouping.transfer.option', context: 'aventura', parameters: { index: 'number' }, es: 'Mover al grupo {index}', pt: 'Mover para o grupo {index}', en: 'Move to group {index}' },
  { key: 'adventure.grouping.transfer.action', context: 'aventura', parameters: {}, es: 'Trasladar manzana', pt: 'Mover maçã', en: 'Move apple' },
  { key: 'adventure.grouping.transfer.buttonaria', context: 'accesibilidad', parameters: {}, es: 'Trasladar una manzana al grupo elegido', pt: 'Mover uma maçã para o grupo escolhido', en: 'Move one apple to the chosen group' },
  { key: 'adventure.grouping.group.add', context: 'aventura', parameters: {}, es: 'Añadir grupo', pt: 'Adicionar grupo', en: 'Add group' },
  { key: 'adventure.grouping.group.remove', context: 'aventura', parameters: {}, es: 'Quitar grupo', pt: 'Remover grupo', en: 'Remove group' },
  { key: 'adventure.grouping.orientation', context: 'aventura', parameters: { rows: 'number', columns: 'number' }, es: 'Representación: {rows} filas de {columns} columnas.', pt: 'Representação: {rows} linhas de {columns} colunas.', en: 'Representation: {rows} rows of {columns} columns.' },
  { key: 'adventure.grouping.group.aria', context: 'accesibilidad', parameters: { index: 'number', count: 'number' }, es: 'Grupo {index} con {count} manzanas', pt: 'Grupo {index} com {count} maçãs', en: 'Group {index} with {count} apples' },
  { key: 'adventure.grouping.apple.alt', context: 'accesibilidad', parameters: {}, es: 'Manzana roja', pt: 'Maçã vermelha', en: 'Red apple' },
  { key: 'adventure.grouping.apple.aria', context: 'accesibilidad', parameters: { item: 'number', group: 'number' }, es: 'Manzana {item} del grupo {group}', pt: 'Maçã {item} do grupo {group}', en: 'Apple {item} of group {group}' },
  { key: 'adventure.grouping.math.items', context: 'aventura', parameters: {}, es: 'Elementos por grupo:', pt: 'Elementos por grupo:', en: 'Items per group:' },
  { key: 'adventure.grouping.math.total', context: 'aventura', parameters: {}, es: 'Total:', pt: 'Total:', en: 'Total:' },
  { key: 'adventure.grouping.math.sum', context: 'aventura', parameters: {}, es: 'Suma repetida:', pt: 'Soma repetida:', en: 'Repeated addition:' },
  { key: 'adventure.grouping.check', context: 'aventura', parameters: {}, es: 'Comprobar agrupación', pt: 'Verificar agrupamento', en: 'Check grouping' },
  { key: 'adventure.grouping.retry', context: 'aventura', parameters: {}, es: 'Los grupos deben ser iguales. Conservamos tus elementos para que puedas corregirlos.', pt: 'Os grupos devem ser iguais. Mantivemos seus elementos para que você possa corrigir.', en: 'The groups must be equal. We kept your items so you can fix them.' },
  { key: 'adventure.grouping.correct', context: 'aventura', parameters: { product: 'number' }, es: '¡Correcto! Hay {product} elementos. Puedes continuar.', pt: 'Correto! Há {product} elementos. Você pode continuar.', en: 'Correct! There are {product} items. You can continue.' },
  { key: 'adventure.grouping.pending.redistribute', context: 'aventura', parameters: {}, es: 'Traslada elementos sin cambiar el total.', pt: 'Mova elementos sem mudar o total.', en: 'Move items without changing the total.' },
  { key: 'adventure.grouping.pending.default', context: 'aventura', parameters: {}, es: 'Puedes probar sin afectar tus estrellas.', pt: 'Você pode tentar sem afetar suas estrelas.', en: 'You can try without affecting your stars.' },

  // Memoria y asociación
  { key: 'adventure.memory.heading', context: 'aventura', parameters: { relation: 'string', grade: 'string', paircount: 'number' }, es: 'Memoria/asociación · Relación: {relation} · Grado: {grade} · {paircount} pares', pt: 'Memória/associação · Relação: {relation} · Nível: {grade} · {paircount} pares', en: 'Memory/matching · Relation: {relation} · Level: {grade} · {paircount} pairs' },
  { key: 'adventure.memory.instruction', context: 'aventura', parameters: {}, es: 'Elige dos tarjetas para descubrir si forman pareja.', pt: 'Escolha duas cartas para descobrir se formam par.', en: 'Choose two cards to see if they form a pair.' },
  { key: 'adventure.memory.grid.aria', context: 'accesibilidad', parameters: {}, es: 'Tarjetas de memoria', pt: 'Cartas de memória', en: 'Memory cards' },
  { key: 'adventure.memory.card.hidden', context: 'aventura', parameters: {}, es: 'Tarjeta oculta', pt: 'Carta oculta', en: 'Hidden card' },
  { key: 'adventure.memory.card.hiddenaria', context: 'accesibilidad', parameters: { position: 'number' }, es: 'Tarjeta oculta {position}', pt: 'Carta oculta {position}', en: 'Hidden card {position}' },
  { key: 'adventure.memory.card.revealedaria', context: 'accesibilidad', parameters: { text: 'string' }, es: 'Tarjeta {text}', pt: 'Carta {text}', en: 'Card {text}' },
  { key: 'adventure.memory.retry', context: 'aventura', parameters: {}, es: 'No forman pareja. Las tarjetas vuelven a estar disponibles.', pt: 'Não formam par. As cartas estão disponíveis novamente.', en: 'They do not form a pair. The cards are available again.' },
  { key: 'adventure.memory.correct', context: 'aventura', parameters: {}, es: '¡Encontraste todas las parejas! Puedes continuar.', pt: 'Você encontrou todos os pares! Você pode continuar.', en: 'You found all the pairs! You can continue.' },
  { key: 'adventure.memory.pairfound', context: 'aventura', parameters: { remaining: 'number' }, es: 'Pareja encontrada. Faltan {remaining}.', pt: 'Par encontrado. Faltam {remaining}.', en: 'Pair found. {remaining} left.' },
  { key: 'adventure.memory.pending', context: 'aventura', parameters: { paircount: 'number' }, es: 'Busca {paircount} pares sin prisa. Puedes usar texto y teclado.', pt: 'Encontre {paircount} pares sem pressa. Você pode usar texto e teclado.', en: 'Find {paircount} pairs at your own pace. You can use text and keyboard.' },

  // Pantalla final infantil (view-fin)
  { key: 'fin.mascot.status', context: 'fin', parameters: {}, es: '¡Muy bien!', pt: 'Muito bem!', en: 'Great job!' },
  { key: 'fin.stars.aria', context: 'accesibilidad', parameters: {}, es: 'Estrellas obtenidas en la ronda', pt: 'Estrelas obtidas na rodada', en: 'Stars earned in the round' },
  { key: 'fin.summary.aria', context: 'accesibilidad', parameters: {}, es: 'Resumen de aciertos de la ronda', pt: 'Resumo de acertos da rodada', en: 'Round score summary' },
  { key: 'fin.adventure.heading', context: 'fin', parameters: {}, es: '¡Aventura completada!', pt: 'Aventura concluída!', en: 'Adventure complete!' },
  { key: 'fin.adventure.message', context: 'fin', parameters: {}, es: '¡Muy bien! Terminaste tu recorrido de Aventura.', pt: 'Muito bem! Você terminou sua aventura.', en: 'Great job! You finished your adventure.' },
  { key: 'fin.adventure.message.neutral', context: 'fin', parameters: {}, es: '¡Muy bien! Gracias por jugar Aventura.', pt: 'Muito bem! Obrigado por jogar a Aventura.', en: 'Great job! Thanks for playing Adventure.' },
  { key: 'fin.adventure.completed.count', context: 'fin', parameters: { completed: 'number', total: 'number' }, es: '{completed} de {total} retos completados', pt: '{completed} de {total} desafios concluídos', en: '{completed} of {total} challenges completed' },
  { key: 'fin.adventure.firstattempt.count', context: 'fin', parameters: { count: 'number', total: 'number' }, es: 'Aciertos al primer intento: {count} de {total}', pt: 'Acertos na primeira tentativa: {count} de {total}', en: 'First-try answers: {count} of {total}' },
  { key: 'fin.stars.count', context: 'fin', parameters: { stars: 'number' }, es: '{stars} de 4 estrellas', pt: '{stars} de 4 estrelas', en: '{stars} of 4 stars' },
  { key: 'fin.score.text', context: 'fin', parameters: { stars: 'number' }, es: 'Aciertos al primer intento: {stars} de 4', pt: 'Acertos na primeira tentativa: {stars} de 4', en: 'First-attempt correct answers: {stars} of 4' },
  { key: 'fin.domain.summary', context: 'fin', parameters: { current: 'number', target: 'number' }, es: 'Rondas válidas: {current} de {target}.', pt: 'Rodadas válidas: {current} de {target}.', en: 'Valid rounds: {current} of {target}.' },
  { key: 'fin.domain.pending', context: 'fin', parameters: { count: 'number' }, es: ' Factores pendientes: {count}.', pt: ' Fatores pendentes: {count}.', en: ' Pending factors: {count}.' },
  { key: 'fin.factors.missing', context: 'fin', parameters: { factors: 'string' }, es: 'Faltan los factores: {factors}.', pt: 'Faltam os fatores: {factors}.', en: 'Missing factors: {factors}.' },
  { key: 'fin.factors.complete', context: 'fin', parameters: {}, es: 'Todos los factores necesarios están cubiertos.', pt: 'Todos os fatores necessários estão cobertos.', en: 'All required factors are covered.' },
  { key: 'fin.heading.four', context: 'fin', parameters: {}, es: '¡Fantástico!', pt: 'Fantástico!', en: 'Fantastic!' },
  { key: 'fin.message.four', context: 'fin', parameters: {}, es: '¡Excelente trabajo! Acertaste todas al primer intento.', pt: 'Excelente trabalho! Você acertou todas na primeira tentativa.', en: 'Excellent work! You got all of them right on the first try.' },
  { key: 'fin.heading.three', context: 'fin', parameters: {}, es: '¡Muy bien hecho!', pt: 'Muito bem!', en: 'Very well done!' },
  { key: 'fin.message.three.unlocked', context: 'fin', parameters: {}, es: '¡Muy bien hecho! Desbloqueaste el siguiente nivel.', pt: 'Muito bem! Você desbloqueou o próximo nível.', en: 'Very well done! You unlocked the next level.' },
  { key: 'fin.message.three.default', context: 'fin', parameters: {}, es: '¡Muy bien hecho! Puedes repetir o practicar otra tabla disponible.', pt: 'Muito bem! Você pode repetir ou praticar outra tabuada disponível.', en: 'Very well done! You can repeat or practice another available table.' },
  { key: 'fin.heading.effort', context: 'fin', parameters: {}, es: '¡Buen esfuerzo!', pt: 'Bom esforço!', en: 'Good effort!' },
  { key: 'fin.message.two', context: 'fin', parameters: {}, es: '¡Buen esfuerzo! Puedes repetir la ronda para ganar más estrellas.', pt: 'Bom esforço! Você pode repetir a rodada para ganhar mais estrelas.', en: 'Good effort! You can repeat the round to earn more stars.' },
  { key: 'fin.message.one', context: 'fin', parameters: {}, es: '¡Buen esfuerzo! Gracias por participar. Puedes repetir la ronda cuando quieras.', pt: 'Bom esforço! Obrigado por participar. Você pode repetir a rodada quando quiser.', en: 'Good effort! Thanks for taking part. You can repeat the round whenever you want.' },
  { key: 'fin.message.zero', context: 'fin', parameters: {}, es: '¡Buen esfuerzo! Gracias por jugar y participar. Puedes repetir la ronda cuando quieras.', pt: 'Bom esforço! Obrigado por jogar e participar. Você pode repetir a rodada quando quiser.', en: 'Good effort! Thanks for playing and taking part. You can repeat the round whenever you want.' },
  { key: 'fin.unlock.level', context: 'fin', parameters: { level: 'number' }, es: '🌟 ¡Desbloqueaste el Nivel {level}!', pt: '🌟 Você desbloqueou o Nível {level}!', en: '🌟 You unlocked Level {level}!' },
  { key: 'fin.next.action', context: 'fin', parameters: {}, es: 'Siguiente nivel', pt: 'Próximo nível', en: 'Next level' },
  { key: 'fin.next.aria', context: 'accesibilidad', parameters: { table: 'number' }, es: 'Siguiente nivel: Tabla del {table}', pt: 'Próximo nível: Tabuada do {table}', en: 'Next level: Times table {table}' },
  { key: 'fin.repeat.action', context: 'fin', parameters: {}, es: 'Repetir ronda', pt: 'Repetir rodada', en: 'Repeat round' },
  { key: 'fin.home.action', context: 'fin', parameters: {}, es: 'Volver a niveles', pt: 'Voltar aos níveis', en: 'Back to levels' }
];

const REQUEST_160_ENTRIES = [
  // Encabezado, Inicio, mascotas, niveles y pie institucional
  { key: 'home.logo.aria', context: 'accesibilidad', parameters: {}, es: 'Ir al inicio de Múltiplo', pt: 'Ir para o início do Múltiplo', en: 'Go to Múltiplo home' },
  { key: 'home.mascot.aria', context: 'accesibilidad', parameters: {}, es: 'Mascota estrella Múltiplo sonriendo alegremente', pt: 'Mascote estrela Múltiplo sorrindo alegremente', en: 'Múltiplo star mascot smiling happily' },
  { key: 'aprende.mascot.aria', context: 'accesibilidad', parameters: {}, es: 'Mascota estrella Múltiplo explicando', pt: 'Mascote estrela Múltiplo explicando', en: 'Múltiplo star mascot explaining' },
  { key: 'juego.mascot.aria', context: 'accesibilidad', parameters: {}, es: 'Mascota estrella Múltiplo acompañando el desafío', pt: 'Mascote estrela Múltiplo acompanhando o desafio', en: 'Múltiplo star mascot accompanying the challenge' },
  { key: 'fin.mascot.aria', context: 'accesibilidad', parameters: {}, es: 'Mascota estrella Múltiplo celebrando alegremente', pt: 'Mascote estrela Múltiplo comemorando alegremente', en: 'Múltiplo star mascot celebrating happily' },
  { key: 'home.adults.entry', context: 'inicio', parameters: {}, es: 'Opciones para adultos', pt: 'Opções para adultos', en: 'Options for grown-ups' },
  { key: 'home.levels.heading', context: 'inicio', parameters: {}, es: 'Elige tu nivel', pt: 'Escolha seu nível', en: 'Choose your level' },
  { key: 'home.levels.grid.aria', context: 'accesibilidad', parameters: {}, es: 'Niveles de multiplicación', pt: 'Níveis de multiplicação', en: 'Multiplication levels' },
  { key: 'home.levels.title', context: 'inicio', parameters: { level: 'number' }, es: 'Tabla del {level}', pt: 'Tabuada do {level}', en: '{level} times table' },
  { key: 'home.levels.available', context: 'inicio', parameters: {}, es: 'Disponible', pt: 'Disponível', en: 'Available' },
  { key: 'home.levels.locked', context: 'inicio', parameters: {}, es: '🔒 Bloqueado', pt: '🔒 Bloqueado', en: '🔒 Locked' },
  { key: 'home.levels.completed', context: 'inicio', parameters: {}, es: 'Completada', pt: 'Concluída', en: 'Completed' },
  { key: 'home.levels.inprogress', context: 'inicio', parameters: { current: 'number', target: 'number' }, es: 'En progreso · {current}/{target} rondas', pt: 'Em andamento · {current}/{target} rodadas', en: 'In progress · {current}/{target} rounds' },
  { key: 'home.levels.aria.available', context: 'accesibilidad', parameters: { level: 'number' }, es: 'Tabla del {level}. Nivel disponible', pt: 'Tabuada do {level}. Nível disponível', en: '{level} times table. Level available' },
  { key: 'home.levels.aria.locked', context: 'accesibilidad', parameters: { level: 'number' }, es: 'Tabla del {level}. Bloqueado', pt: 'Tabuada do {level}. Bloqueado', en: '{level} times table. Locked' },
  { key: 'home.levels.aria.completed', context: 'accesibilidad', parameters: { level: 'number' }, es: 'Tabla del {level}. Tabla completada', pt: 'Tabuada do {level}. Tabuada concluída', en: '{level} times table. Table completed' },
  { key: 'home.levels.aria.inprogress', context: 'accesibilidad', parameters: { level: 'number' }, es: 'Tabla del {level}. En progreso', pt: 'Tabuada do {level}. Em andamento', en: '{level} times table. In progress' },
  { key: 'footer.aria', context: 'accesibilidad', parameters: {}, es: 'Información institucional de Pilopia', pt: 'Informações institucionais da Pilopia', en: 'Pilopia institutional information' },
  { key: 'footer.signature', context: 'inicio', parameters: {}, es: 'Juegos hechos con cariño.', pt: 'Jogos feitos com carinho.', en: 'Games made with care.' },
  { key: 'footer.note', context: 'inicio', parameters: {}, es: 'Múltiplo — Juego educativo sin publicidad ni cuentas; conserva el progreso en este dispositivo.', pt: 'Múltiplo — Jogo educativo sem anúncios nem contas; mantém o progresso neste dispositivo.', en: 'Múltiplo — Free educational game with no ads or accounts; keeps progress on this device.' },
  { key: 'footer.attribution.developer', context: 'inicio', parameters: {}, es: 'Desarrollado por Pilopia', pt: 'Desenvolvido pela Pilopia', en: 'Developed by Pilopia' },
  { key: 'footer.attribution.tagline', context: 'inicio', parameters: {}, es: 'Juegos hechos con cariño', pt: 'Jogos feitos com carinho', en: 'Games made with care' },
  { key: 'footer.rights', context: 'inicio', parameters: {}, es: 'Pilopia. Todos los derechos reservados.', pt: 'Pilopia. Todos os direitos reservados.', en: 'Pilopia. All rights reserved.' },
  { key: 'footer.credit.prefix', context: 'inicio', parameters: {}, es: 'Desarrollado por', pt: 'Desenvolvido por', en: 'Developed by' },
  { key: 'footer.nav.aria', context: 'accesibilidad', parameters: {}, es: 'Enlaces institucionales', pt: 'Links institucionais', en: 'Institutional links' },
  { key: 'footer.nav.support', context: 'inicio', parameters: {}, es: 'Colabora con Pilopia', pt: 'Colabore com a Pilopia', en: 'Support Pilopia' },
  { key: 'footer.nav.privacy', context: 'inicio', parameters: {}, es: 'Privacidad', pt: 'Privacidade', en: 'Privacy' },
  { key: 'footer.nav.terms', context: 'inicio', parameters: {}, es: 'Términos', pt: 'Termos', en: 'Terms' },

  // Área para adultos e identidad
  { key: 'adult.back', context: 'identidad', parameters: {}, es: 'Volver a Inicio', pt: 'Voltar ao Início', en: 'Back to Home' },
  { key: 'adult.logout', context: 'identidad', parameters: {}, es: 'Cerrar sesión', pt: 'Sair da sessão', en: 'Sign out' },
  { key: 'adult.logout.done', context: 'identidad', parameters: {}, es: 'Sesión cerrada.', pt: 'Sessão encerrada.', en: 'Signed out.' },
  { key: 'adult.logout.localonly', context: 'identidad', parameters: {}, es: 'Sesión cerrada en este dispositivo. No se pudo confirmar el cierre remoto.', pt: 'Sessão encerrada neste dispositivo. Não foi possível confirmar o encerramento remoto.', en: 'Signed out on this device. Remote sign-out could not be confirmed.' },
  { key: 'adult.google.login', context: 'identidad', parameters: {}, es: 'Continuar con Google (adulto)', pt: 'Continuar com o Google (adulto)', en: 'Continue with Google (grown-up)' },
  { key: 'adult.child.login', context: 'identidad', parameters: {}, es: 'Iniciar sesión infantil', pt: 'Entrar com acesso infantil', en: 'Child sign in' },
  { key: 'adult.child.recovery', context: 'identidad', parameters: {}, es: 'Recuperar acceso infantil', pt: 'Recuperar acesso infantil', en: 'Recover child access' },
  { key: 'adult.child.username', context: 'identidad', parameters: {}, es: 'Usuario infantil', pt: 'Usuário infantil', en: 'Child username' },
  { key: 'adult.child.password', context: 'identidad', parameters: {}, es: 'Contraseña', pt: 'Senha', en: 'Password' },
  { key: 'adult.child.submit', context: 'identidad', parameters: {}, es: 'Entrar', pt: 'Entrar', en: 'Sign in' },
  { key: 'adult.child.login.ready', context: 'identidad', parameters: {}, es: 'Acceso infantil listo.', pt: 'Acesso infantil pronto.', en: 'Child access ready.' },
  { key: 'adult.recovery.token', context: 'identidad', parameters: {}, es: 'Token entregado por el adulto', pt: 'Token entregue pelo adulto', en: 'Token provided by grown-up' },
  { key: 'adult.recovery.password', context: 'identidad', parameters: {}, es: 'Nueva contraseña', pt: 'Nova senha', en: 'New password' },
  { key: 'adult.recovery.submit', context: 'identidad', parameters: {}, es: 'Recuperar acceso', pt: 'Recuperar acesso', en: 'Recover access' },
  { key: 'adult.recovery.invalidpassword', context: 'identidad', parameters: {}, es: 'Corrige la contraseña: debe tener entre 8 y 64 caracteres.', pt: 'Corrija a senha: deve ter entre 8 e 64 caracteres.', en: 'Fix the password: it must be between 8 and 64 characters.' },
  { key: 'adult.recovery.ready', context: 'identidad', parameters: {}, es: 'Recuperación lista. Ahora puedes iniciar sesión infantil.', pt: 'Recuperação concluída. Agora você pode entrar com o acesso infantil.', en: 'Recovery complete. You can now use child sign in.' },
  { key: 'adult.recovery.unavailable', context: 'identidad', parameters: {}, es: 'El token de recuperación no está disponible. Comprueba el token obtenido fuera de Múltiplo.', pt: 'O token de recuperação não está disponível. Verifique o token obtido fora do Múltiplo.', en: 'The recovery token is unavailable. Check the token obtained outside Múltiplo.' },
  { key: 'adult.recovery.locked', context: 'identidad', parameters: {}, es: 'La recuperación infantil está temporalmente bloqueada. Espera y vuelve a intentarlo más tarde.', pt: 'A recuperação infantil está temporariamente bloqueada. Aguarde e tente novamente mais tarde.', en: 'Child recovery is temporarily locked. Wait and try again later.' },
  { key: 'adult.recovery.ratelimited', context: 'identidad', parameters: {}, es: 'Demasiados intentos de recuperación. Espera antes de volver a intentarlo.', pt: 'Muitas tentativas de recuperação. Aguarde antes de tentar novamente.', en: 'Too many recovery attempts. Wait before trying again.' },
  { key: 'adult.recovery.network', context: 'identidad', parameters: {}, es: 'No hay conexión con la recuperación. Puedes jugar gratis sin perder tu progreso.', pt: 'Sem conexão com a recuperação. Você pode jogar grátis sem perder seu progresso.', en: 'There is no connection to recovery. You can play for free without losing your progress.' },
  { key: 'adult.recovery.generic', context: 'identidad', parameters: {}, es: 'No se pudo completar la recuperación. Puedes jugar gratis o corregir los datos.', pt: 'Não foi possível concluir a recuperação. Você pode jogar grátis ou corrigir os dados.', en: 'Recovery could not be completed. You can play for free or correct the details.' },
  { key: 'adult.access.serviceunavailable', context: 'identidad', parameters: {}, es: 'El servicio para adultos está temporalmente indisponible. Puedes jugar gratis sin perder tu progreso.', pt: 'O serviço para adultos está temporariamente indisponível. Você pode jogar grátis sem perder seu progresso.', en: 'The adult service is temporarily unavailable. You can play for free without losing your progress.' },
  { key: 'adult.access.undetermined', context: 'identidad', parameters: {}, es: 'El acceso no está disponible y no se pudo determinar la causa. Puedes jugar gratis sin perder tu progreso.', pt: 'O acesso não está disponível e não foi possível determinar a causa. Você pode jogar grátis sem perder seu progresso.', en: 'Access is unavailable and its cause could not be determined. You can play for free without losing your progress.' },
  { key: 'adult.profiles.aria', context: 'accesibilidad', parameters: {}, es: 'Perfiles autorizados', pt: 'Perfis autorizados', en: 'Authorized profiles' },
  { key: 'adult.profiles.load', context: 'identidad', parameters: {}, es: 'Cargar perfiles autorizados', pt: 'Carregar perfis autorizados', en: 'Load authorized profiles' },
  { key: 'adult.sync.heading', context: 'identidad', parameters: {}, es: 'Sincronización voluntaria', pt: 'Sincronização voluntária', en: 'Voluntary sync' },
  { key: 'adult.sync.status.off', context: 'identidad', parameters: {}, es: 'Apagada hasta que un adulto la confirme.', pt: 'Desativada até que um adulto confirme.', en: 'Off until a grown-up confirms it.' },
  { key: 'adult.sync.enable', context: 'identidad', parameters: {}, es: 'Elegir sincronización', pt: 'Escolher sincronização', en: 'Choose sync' },
  { key: 'adult.sync.import', context: 'identidad', parameters: {}, es: 'Importar historial con consentimiento', pt: 'Importar histórico com consentimento', en: 'Import history with consent' },
  { key: 'adult.sync.status.enabled', context: 'identidad', parameters: {}, es: 'Sincronización elegida. Requiere confirmar cada envío.', pt: 'Sincronização escolhida. Exige confirmação em cada envio.', en: 'Sync selected. Each upload requires confirmation.' },
  { key: 'adult.sync.status.needconsent', context: 'identidad', parameters: {}, es: 'Falta confirmar el consentimiento para importar.', pt: 'Falta confirmar o consentimento para importar.', en: 'Consent must be confirmed before importing.' },
  { key: 'adult.sync.status.needprofile', context: 'identidad', parameters: {}, es: 'Elige un único perfil autorizado antes de importar.', pt: 'Escolha um único perfil autorizado antes de importar.', en: 'Choose a single authorized profile before importing.' },
  { key: 'adult.sync.status.importing', context: 'identidad', parameters: {}, es: 'Importación en curso…', pt: 'Importação em andamento…', en: 'Import in progress…' },
  { key: 'adult.sync.status.noauth', context: 'identidad', parameters: {}, es: 'No se pudo iniciar la importación: falta autorización adulta.', pt: 'Não foi possível iniciar a importação: falta autorização adulta.', en: 'Could not start import: grown-up authorization is required.' },
  { key: 'adult.sync.status.ignored', context: 'identidad', parameters: {}, es: 'La importación terminó fuera del perfil activo.', pt: 'A importação terminou fora do perfil ativo.', en: 'The import finished outside the active profile.' },
  { key: 'adult.sync.status.completed', context: 'identidad', parameters: { pending: 'number', rejected: 'number' }, es: 'Importación completada. Pendientes: {pending}. Rechazados: {rejected}.', pt: 'Importação concluída. Pendentes: {pending}. Rejeitados: {rejected}.', en: 'Import complete. Pending: {pending}. Rejected: {rejected}.' },
  { key: 'adult.sync.status.error', context: 'identidad', parameters: {}, es: 'No se pudo importar. El progreso local se conserva.', pt: 'Não foi possível importar. O progresso local foi mantido.', en: 'Could not import. Local progress is kept.' },
  { key: 'adult.sync.status.errorstatus', context: 'identidad', parameters: { status: 'number' }, es: 'No se pudo importar (HTTP {status}). El progreso local se conserva.', pt: 'Não foi possível importar (HTTP {status}). O progresso local foi mantido.', en: 'Could not import (HTTP {status}). Local progress is kept.' },
  { key: 'adult.language.heading', context: 'identidad', parameters: {}, es: 'Idioma', pt: 'Idioma', en: 'Language' },

  // Accesorios del vestuario
  { key: 'wardrobe.accessory.glasses', context: 'vestuario', parameters: {}, es: 'Gafas', pt: 'Óculos', en: 'Glasses' },
  { key: 'wardrobe.accessory.hat', context: 'vestuario', parameters: {}, es: 'Sombrero', pt: 'Chapéu', en: 'Hat' },
  { key: 'wardrobe.accessory.shoes', context: 'vestuario', parameters: {}, es: 'Zapatos', pt: 'Sapatos', en: 'Shoes' },
  { key: 'wardrobe.accessory.cape', context: 'vestuario', parameters: {}, es: 'Capa', pt: 'Capa', en: 'Cape' },
  { key: 'wardrobe.accessory.outfit', context: 'vestuario', parameters: {}, es: 'Armadura', pt: 'Armadura', en: 'Outfit' }
];

const REQUEST_262_TABLA1_ENTRIES = [
  { key: 'adventure.tabla1.repartir.title', context: 'aventura', parameters: {}, es: 'Pon una en cada canasta', pt: 'Coloque uma em cada cesta', en: 'Put one in each basket' },
  { key: 'adventure.tabla1.repartir.full', context: 'aventura', parameters: {}, es: 'Esa canasta ya tiene una. Ponla en una vacía.', pt: 'Essa cesta já tem uma. Coloque em uma vazia.', en: 'That basket already has one. Put it in an empty one.' },
  { key: 'adventure.tabla1.repartir.unequal', context: 'aventura', parameters: {}, es: 'Cada grupo debe tener la misma cantidad.', pt: 'Cada grupo deve ter a mesma quantidade.', en: 'Each group must have the same amount.' },
  { key: 'adventure.tabla1.repartir.done', context: 'aventura', parameters: {}, es: '¡Listo! 3 grupos de 1', pt: 'Pronto! 3 grupos de 1', en: 'Done! 3 groups of 1' },
  { key: 'adventure.tabla1.basket.aria', context: 'accesibilidad', parameters: { index: 'number' }, es: 'Canasta {index}', pt: 'Cesta {index}', en: 'Basket {index}' },
  { key: 'adventure.tabla1.apple.token', context: 'accesibilidad', parameters: { index: 'number' }, es: 'Manzana disponible {index}', pt: 'Maçã disponível {index}', en: 'Available apple {index}' },
  { key: 'adventure.tabla1.apple.choice', context: 'accesibilidad', parameters: { index: 'number' }, es: 'Manzana {index}', pt: 'Maçã {index}', en: 'Apple {index}' },
  { key: 'adventure.tabla1.elegir.title', context: 'aventura', parameters: {}, es: '¿Cuántas manzanas necesitas?', pt: 'De quantas maçãs você precisa?', en: 'How many apples do you need?' },
  { key: 'adventure.tabla1.elegir.ready', context: 'aventura', parameters: {}, es: 'Listo', pt: 'Pronto', en: 'Done' },
  { key: 'adventure.tabla1.elegir.missingone', context: 'aventura', parameters: {}, es: 'Falta una canasta por llenar.', pt: 'Falta preencher uma cesta.', en: 'One basket still needs an apple.' },
  { key: 'adventure.tabla1.elegir.missingmany', context: 'aventura', parameters: { missing: 'number' }, es: 'Faltan {missing} manzanas.', pt: 'Faltam {missing} maçãs.', en: 'You need {missing} more apples.' },
  { key: 'adventure.tabla1.elegir.extraone', context: 'aventura', parameters: {}, es: 'Sobra 1 manzana.', pt: 'Sobra 1 maçã.', en: '1 apple too many.' },
  { key: 'adventure.tabla1.elegir.extramany', context: 'aventura', parameters: { extra: 'number' }, es: 'Sobran {extra} manzanas.', pt: 'Sobram {extra} maçãs.', en: '{extra} apples too many.' },
  { key: 'adventure.tabla1.elegir.correct', context: 'aventura', parameters: {}, es: '¡Exacto! 5 manzanas para 5 canastas.', pt: 'Isso mesmo! 5 maçãs para 5 cestas.', en: 'Exact! 5 apples for 5 baskets.' },
  { key: 'adventure.tabla1.conectar.title', context: 'aventura', parameters: {}, es: 'Une con la operación', pt: 'Ligue com a operação', en: 'Match with the expression' },
  { key: 'adventure.tabla1.conectar.dot', context: 'accesibilidad', parameters: {}, es: 'Punto para conectar con la operación', pt: 'Ponto para ligar com a operação', en: 'Dot to connect with the expression' },
  { key: 'adventure.tabla1.conectar.retry', context: 'aventura', parameters: {}, es: 'Cuenta los platos: hay una manzana en cada plato.', pt: 'Conte os pratos: há uma maçã em cada prato.', en: 'Count the plates: there is one apple on each plate.' },
  { key: 'adventure.tabla1.conectar.helper', context: 'aventura', parameters: {}, es: 'Repartir para comprobar', pt: 'Distribuir para conferir', en: 'Count plates to check' },
  { key: 'adventure.tabla1.conectar.hidehelper', context: 'aventura', parameters: {}, es: 'Ocultar conteo de platos', pt: 'Ocultar contagem dos pratos', en: 'Hide plate count' },
  { key: 'adventure.tabla1.plate.aria', context: 'accesibilidad', parameters: { index: 'number' }, es: 'Plato {index} con 1 manzana', pt: 'Prato {index} com 1 maçã', en: 'Plate {index} with 1 apple' },
  { key: 'adventure.tabla1.celebrar.title', context: 'aventura', parameters: {}, es: '¡Una para cada plato!', pt: 'Uma para cada prato!', en: 'One for each plate!' },
  { key: 'adventure.tabla1.celebrar.subtitle', context: 'aventura', parameters: {}, es: 'Pusiste una manzana en cada plato · 4 grupos de 1', pt: 'Você colocou uma maçã em cada prato · 4 grupos de 1', en: 'You put one apple on each plate · 4 groups of 1' },
  { key: 'adventure.tabla1.celebrar.finish', context: 'aventura', parameters: {}, es: 'Terminar', pt: 'Concluir', en: 'Finish' },
  { key: 'adventure.tabla1.celebrar.keepplaying', context: 'aventura', parameters: {}, es: 'Seguir jugando', pt: 'Continuar jogando', en: 'Keep playing' },
  { key: 'adventure.tabla1.commute.aria', context: 'aventura', parameters: {}, es: 'Explora 6 por 1 y 1 por 6', pt: 'Explore 6 vezes 1 e 1 vez 6', en: 'Explore 6 times 1 and 1 times 6' },
  { key: 'adventure.tabla1.commute.plate.empty.aria', context: 'aventura', parameters: { index: 'number' }, es: 'Plato {index} vacío', pt: 'Prato {index} vazio', en: 'Empty plate {index}' },
  { key: 'adventure.tabla1.commute.plate.filled.aria', context: 'aventura', parameters: { index: 'number' }, es: 'Plato {index} con 1 manzana', pt: 'Prato {index} com 1 maçã', en: 'Plate {index} with 1 apple' },
  { key: 'adventure.tabla1.commute.plates6.aria', context: 'aventura', parameters: {}, es: '6 platos', pt: '6 pratos', en: '6 plates' },
  { key: 'adventure.tabla1.commute.plates4.aria', context: 'aventura', parameters: {}, es: 'Platos con una manzana cada uno', pt: 'Pratos com uma maçã cada um', en: 'Plates with one apple each' },
  { key: 'adventure.tabla1.commute.tray.aria', context: 'aventura', parameters: {}, es: 'Manzanas para repartir', pt: 'Maçãs para distribuir', en: 'Apples to place' },
  { key: 'adventure.tabla1.commute.apple.aria', context: 'aventura', parameters: { index: 'number' }, es: 'Manzana {index}', pt: 'Maçã {index}', en: 'Apple {index}' },
  { key: 'adventure.tabla1.commute.plate.full', context: 'aventura', parameters: {}, es: 'Ese plato ya tiene una manzana. Elige otro vacío.', pt: 'Esse prato já tem uma maçã. Escolha outro vazio.', en: 'That plate already has an apple. Pick an empty one.' },
  { key: 'adventure.tabla1.commute.remaining.one', context: 'aventura', parameters: {}, es: 'Falta 1 manzana', pt: 'Falta 1 maçã', en: '1 apple left' },
  { key: 'adventure.tabla1.commute.remaining.many', context: 'aventura', parameters: { count: 'number' }, es: 'Faltan {count} manzanas', pt: 'Faltam {count} maçãs', en: '{count} apples left' },
  { key: 'adventure.tabla1.commute.repartir.title', context: 'aventura', parameters: {}, es: 'Pon una manzana en cada plato', pt: 'Coloque uma maçã em cada prato', en: 'Put one apple on each plate' },
  { key: 'adventure.tabla1.commute.ver6x1.title', context: 'aventura', parameters: {}, es: '6 platos de 1 manzana', pt: '6 pratos de 1 maçã', en: '6 plates of 1 apple' },
  { key: 'adventure.tabla1.commute.ver6x1.sub', context: 'aventura', parameters: {}, es: '6 grupos, 1 manzana en cada uno', pt: '6 grupos, 1 maçã em cada um', en: '6 groups, 1 apple in each' },
  { key: 'adventure.tabla1.commute.join', context: 'aventura', parameters: {}, es: 'Juntar', pt: 'Juntar', en: 'Join' },
  { key: 'adventure.tabla1.commute.juntar.title', context: 'aventura', parameters: {}, es: '¡Mismas manzanas, un solo plato!', pt: 'Mesmas maçãs, um só prato!', en: 'Same apples, one plate!' },
  { key: 'adventure.tabla1.commute.juntar.sub', context: 'aventura', parameters: {}, es: '1 plato con 6 manzanas', pt: '1 prato com 6 maçãs', en: '1 plate with 6 apples' },
  { key: 'adventure.tabla1.commute.same.explain', context: 'aventura', parameters: {}, es: 'Cambió cómo se reparten, no cuántas hay: siguen siendo 6.', pt: 'Mudou como se distribuem, não quantas há: continuam sendo 6.', en: 'How they are arranged changed, not how many there are: still 6.' },
  { key: 'adventure.tabla1.commute.predict.title', context: 'aventura', parameters: {}, es: 'Otro reparto', pt: 'Outra distribuição', en: 'Another arrangement' },
  { key: 'adventure.tabla1.commute.predict.solvedtitle', context: 'aventura', parameters: {}, es: 'Ahora juntas en un plato', pt: 'Agora juntas em um prato', en: 'Now together on one plate' },
  { key: 'adventure.tabla1.commute.predict.question', context: 'aventura', parameters: {}, es: 'Si las juntamos en un plato, ¿cuántas quedarán?', pt: 'Se juntarmos todas em um prato, quantas ficarão?', en: 'If we put them on one plate, how many will there be?' },
  { key: 'adventure.tabla1.commute.predict.options.aria', context: 'aventura', parameters: {}, es: 'Opciones de cantidad', pt: 'Opções de quantidade', en: 'Amount options' },
  { key: 'adventure.tabla1.commute.predict.plate4.aria', context: 'aventura', parameters: {}, es: '1 plato con 4 manzanas', pt: '1 prato com 4 maçãs', en: '1 plate with 4 apples' },
  { key: 'adventure.tabla1.commute.predict.retry', context: 'aventura', parameters: {}, es: 'Cuenta las manzanas en los platos e inténtalo de nuevo.', pt: 'Conte as maçãs nos pratos e tente novamente.', en: 'Count the apples on the plates and try again.' },
  { key: 'adventure.tabla1.commute.predict.correct', context: 'aventura', parameters: {}, es: '¡Exacto! Siguen siendo 4 manzanas.', pt: 'Isso mesmo! Continuam sendo 4 maçãs.', en: 'Exactly! Still 4 apples.' },
  { key: 'adventure.tabla1.commute.match.title', context: 'aventura', parameters: {}, es: '¿Cómo están repartidas?', pt: 'Como estão distribuídas?', en: 'How are they arranged?' },
  { key: 'adventure.tabla1.commute.match.hint', context: 'aventura', parameters: {}, es: 'Elige la operación que muestra cómo están repartidas.', pt: 'Escolha a operação que mostra como estão distribuídas.', en: 'Choose the operation that shows how they are arranged.' },
  { key: 'adventure.tabla1.commute.match.sameamount', context: 'aventura', parameters: {}, es: '1 × 4 también da 4, pero muestra 1 plato con 4 manzanas. Aquí hay varios platos con 1.', pt: '1 × 4 também dá 4, mas mostra 1 prato com 4 maçãs. Aqui há vários pratos com 1.', en: '1 × 4 also makes 4, but it shows 1 plate with 4 apples. Here there are separate plates with 1.' },
  { key: 'adventure.tabla1.commute.match.options.aria', context: 'aventura', parameters: {}, es: 'Opciones de operación', pt: 'Opções de operação', en: 'Operation options' },
  { key: 'adventure.tabla1.commute.match.retry', context: 'aventura', parameters: {}, es: 'Mira cuántos platos hay y cuántas manzanas tiene cada plato.', pt: 'Veja quantos pratos há e quantas maçãs cada prato tem.', en: 'Look at how many plates there are and how many apples each plate has.' },
  { key: 'adventure.tabla1.commute.match.correct', context: 'aventura', parameters: {}, es: '¡Muy bien! 4 platos con 1 manzana es 4 × 1.', pt: 'Muito bem! 4 pratos com 1 maçã é 4 × 1.', en: 'Great job! 4 plates with 1 apple is 4 × 1.' },
  { key: 'adventure.tabla1.practice.prompt', context: 'aventura', parameters: {}, es: 'Elige la respuesta', pt: 'Escolha a resposta', en: 'Choose the answer' },
  { key: 'adventure.tabla1.early.one', context: 'aventura', parameters: {}, es: "Pon una manzana en el plato", pt: "Coloque uma maçã no prato", en: "Put one apple on the plate" },
  { key: 'adventure.tabla1.early.two', context: 'aventura', parameters: {}, es: "Arma dos grupos de uno y un grupo de dos", pt: "Monte dois grupos de um e um grupo de dois", en: "Make two groups of one and one group of two" },
  { key: 'adventure.tabla1.early.threeofone', context: 'aventura', parameters: {}, es: 'Pon una manzana en cada canasta', pt: 'Coloque uma maçã em cada cesta', en: 'Put one apple in each basket' },
  { key: 'adventure.tabla1.early.oneofthree', context: 'aventura', parameters: {}, es: 'Pon tres manzanas en la canasta', pt: 'Coloque três maçãs na cesta', en: 'Put three apples in the basket' },
  { key: 'adventure.tabla1.early.explaintwoone', context: 'aventura', parameters: {}, es: "Dos canastas con una manzana en cada una: dos por uno.", pt: "Duas cestas com uma maçã em cada uma: dois vezes um.", en: "Two baskets with one apple in each: two times one." },
  { key: 'adventure.tabla1.early.explainonetwo', context: 'aventura', parameters: {}, es: "Una canasta con dos manzanas: uno por dos.", pt: "Uma cesta com duas maçãs: um vezes dois.", en: "One basket with two apples: one times two." },
  { key: 'adventure.tabla1.early.explainthreeone', context: 'aventura', parameters: {}, es: "Tres canastas con una manzana en cada una: tres por uno.", pt: "Três cestas com uma maçã em cada uma: três vezes um.", en: "Three baskets with one apple in each: three times one." },
  { key: 'adventure.tabla1.early.explainonethree', context: 'aventura', parameters: {}, es: "Una canasta con tres manzanas: uno por tres.", pt: "Uma cesta com três maçãs: um vezes três.", en: "One basket with three apples: one times three." },
  { key: 'adventure.tabla1.early.seriesprompt', context: 'aventura', parameters: {}, es: "Mira la serie. ¿Qué número falta?", pt: "Olhe a sequência. Qual número está faltando?", en: "Look at the pattern. What number is missing?" },
  { key: 'adventure.tabla1.early.seriesretry', context: 'aventura', parameters: {}, es: "Mira la serie otra vez.", pt: "Olhe a sequência de novo.", en: "Look at the pattern again." },
  { key: 'adventure.tabla1.early.finalgiftprogress', context: 'aventura', parameters: { score: 'number', total: 'number' }, es: 'Regalo final: {score} de {total} manzanas', pt: 'Presente final: {score} de {total} maçãs', en: 'Final gift: {score} of {total} apples' },
  { key: 'adventure.tabla1.early.solvedmultiplication', context: 'aventura', parameters: {}, es: '¡Resolviste la multiplicación!', pt: 'Você resolveu a multiplicação!', en: 'You solved the multiplication!' },
  { key: 'adventure.tabla1.early.seriesnext', context: 'aventura', parameters: { factor: 'number' }, es: 'Completaste la serie. Ahora vamos con el {factor}.', pt: 'Você completou a sequência. Agora vamos para o {factor}.', en: 'You finished the pattern. Next up: {factor}.' },
  { key: 'adventure.tabla1.early.seriesfinaldone', context: 'aventura', parameters: {}, es: 'Completaste la serie y el repaso de la tabla del uno.', pt: 'Você completou a sequência e revisou a tabuada do um.', en: 'You finished the pattern and reviewed the ones table.' },
  { key: 'adventure.tabla1.early.advanced', context: 'aventura', parameters: {}, es: "¡Avanzaste!", pt: "Você avançou!", en: "You did it!" },
  { key: 'adventure.tabla1.early.keypad', context: 'aventura', parameters: {}, es: "Teclado de números", pt: "Teclado numérico", en: "Number pad" },
  { key: 'adventure.tabla1.early.backspace', context: 'aventura', parameters: {}, es: "Borrar un número", pt: "Apagar um número", en: "Delete a digit" },
  { key: 'adventure.tabla1.early.missing', context: 'aventura', parameters: {}, es: "Número que falta", pt: "Número que falta", en: "Missing number" },
  { key: 'adventure.tabla1.early.feedpig', context: 'aventura', parameters: {}, es: "Dale cuatro manzanas al cerdo.", pt: "Dê quatro maçãs ao porquinho.", en: "Give the pig four apples." },
  { key: 'adventure.tabla1.early.feedhorses', context: 'aventura', parameters: {}, es: "Dale una manzana a cada caballo.", pt: "Dê uma maçã a cada cavalo.", en: "Give each horse one apple." },
  { key: 'adventure.tabla1.early.explainpig', context: 'aventura', parameters: {}, es: "Un cerdo con cuatro manzanas: uno por cuatro.", pt: "Um porquinho com quatro maçãs: um vezes quatro.", en: "One pig with four apples: one times four." },
  { key: 'adventure.tabla1.early.explainhorses', context: 'aventura', parameters: {}, es: "Cuatro caballos con una manzana cada uno: cuatro por uno.", pt: "Quatro cavalos com uma maçã cada: quatro vezes um.", en: "Four horses with one apple each: four times one." },
  { key: 'adventure.tabla1.early.pig', context: 'aventura', parameters: {"count": "number"}, es: "Cerdo {count}", pt: "Porquinho {count}", en: "Pig {count}" },
  { key: 'adventure.tabla1.early.horse', context: 'aventura', parameters: {"count": "number"}, es: "Caballo {count}", pt: "Cavalo {count}", en: "Horse {count}" },
  { key: 'adventure.tabla1.early.catcher', context: 'aventura', parameters: { count: 'number' }, es: "Persona {count} con su canasta", pt: "Pessoa {count} com sua cesta", en: "Person {count} with a basket" },
  { key: 'adventure.tabla1.early.draghere', context: 'aventura', parameters: {}, es: 'Arrastra aquí', pt: 'Arraste aqui', en: 'Drag here' },
  { key: 'adventure.tabla1.early.loaded', context: 'aventura', parameters: {}, es: 'Lista', pt: 'Pronta', en: 'Ready' },
  { key: 'adventure.tabla1.early.loadlaunch', context: 'aventura', parameters: {}, es: "Cargar la catapulta", pt: "Carregar a catapulta", en: "Load the launcher" },
  { key: 'adventure.tabla1.early.launch', context: 'aventura', parameters: {}, es: "Lanzar", pt: "Lançar", en: "Launch" },
  { key: 'adventure.tabla1.early.returnriver', context: 'aventura', parameters: {}, es: "Devolver manzana al lado de salida", pt: "Devolver a maçã ao lado de partida", en: "Return the apple to the starting bank" },
  { key: 'adventure.tabla1.early.retrycrossfive', context: 'aventura', parameters: {}, es: "Revisa la canasta. Una persona debe recibir cinco manzanas.", pt: "Confira a cesta. Uma pessoa deve receber cinco maçãs.", en: "Check the basket. One person should catch five apples." },
  { key: 'adventure.tabla1.early.retrycrosseach', context: 'aventura', parameters: {}, es: "Revisa el reparto. Cada persona debe recibir una manzana.", pt: "Confira a distribuição. Cada pessoa deve receber uma maçã.", en: "Check the groups. Each person should catch one apple." },
  { key: 'adventure.tabla1.early.crossfive', context: 'aventura', parameters: {}, es: "Lanza cinco manzanas a la persona con la canasta.", pt: "Lance cinco maçãs para a pessoa com a cesta.", en: "Launch five apples to the person holding the basket." },
  { key: 'adventure.tabla1.early.questshaketree', context: 'aventura', parameters: {}, es: 'Sacudir el árbol', pt: 'Balançar a árvore', en: 'Shake the tree' },
  { key: 'adventure.tabla1.early.servesix', context: 'aventura', parameters: {}, es: "Pon seis manzanas en el plato de un mesero.", pt: "Coloque seis maçãs no prato de um garçom.", en: "Put six apples on one waiter’s plate." },
  { key: 'adventure.tabla1.early.serveeach', context: 'aventura', parameters: {}, es: "Pon una manzana en el plato de cada mesero.", pt: "Coloque uma maçã no prato de cada garçom.", en: "Put one apple on each waiter’s plate." },
  { key: 'adventure.tabla1.early.croweach', context: 'aventura', parameters: {}, es: "Pon una manzana en cada canasta.", pt: "Coloque uma maçã em cada cesta.", en: "Put one apple in each basket." },
  { key: 'adventure.tabla1.early.milleach', context: 'aventura', parameters: {}, es: "Pon una manzana en cada saco.", pt: "Coloque uma maçã em cada saco.", en: "Put one apple in each sack." },
  { key: 'adventure.tabla1.early.loadcarts', context: 'aventura', parameters: {}, es: "Pon una manzana en cada carrito.", pt: "Coloque uma maçã em cada carrinho.", en: "Put one apple in each cart." },
  { key: 'adventure.tabla1.early.gifteach', context: 'aventura', parameters: {}, es: "Pon una manzana en cada cajita.", pt: "Coloque uma maçã em cada caixa.", en: "Put one apple in each box." },
  { key: 'adventure.tabla1.early.explainservesix', context: 'aventura', parameters: {}, es: "Un mesero con seis manzanas en su plato: uno por seis.", pt: "Um garçom com seis maçãs no prato: um vezes seis.", en: "One waiter with six apples on their plate: one times six." },
  { key: 'adventure.tabla1.early.explainserveeach', context: 'aventura', parameters: {}, es: "Seis meseros con una manzana en cada plato: seis por uno.", pt: "Seis garçons com uma maçã em cada prato: seis vezes um.", en: "Six waiters with one apple on each plate: six times one." },
  { key: 'adventure.tabla1.early.explaincroweach', context: 'aventura', parameters: {}, es: "Siete canastas con una manzana en cada una: siete por uno.", pt: "Sete cestas com uma maçã em cada uma: sete vezes um.", en: "Seven baskets with one apple in each: seven times one." },
  { key: 'adventure.tabla1.early.explainmilleach', context: 'aventura', parameters: {}, es: "Ocho sacos con una manzana en cada uno: ocho por uno.", pt: "Oito sacos com uma maçã em cada um: oito vezes um.", en: "Eight sacks with one apple in each: eight times one." },
  { key: 'adventure.tabla1.early.explainloadcarts', context: 'aventura', parameters: {}, es: "Nueve carritos con una manzana en cada uno: nueve por uno.", pt: "Nove carrinhos com uma maçã em cada um: nove vezes um.", en: "Nine carts with one apple in each: nine times one." },
  { key: 'adventure.tabla1.early.explaingifteach', context: 'aventura', parameters: {}, es: "Diez cajitas con una manzana en cada una: diez por uno.", pt: "Dez caixas com uma maçã em cada uma: dez vezes um.", en: "Ten boxes with one apple in each: ten times one." },
  { key: 'adventure.tabla1.early.waiter', context: 'aventura', parameters: { count: 'number' }, es: "Plato del mesero {count}", pt: "Prato do garçom {count}", en: "Waiter’s plate {count}" },
  { key: 'adventure.tabla1.early.sack', context: 'aventura', parameters: { count: 'number' }, es: "Saco {count}", pt: "Saco {count}", en: "Sack {count}" },
  { key: 'adventure.tabla1.early.orchardcart', context: 'aventura', parameters: { count: 'number' }, es: "Carrito {count}", pt: "Carrinho {count}", en: "Cart {count}" },
  { key: 'adventure.tabla1.early.applegift', context: 'aventura', parameters: { count: 'number' }, es: "Cajita {count}", pt: "Caixa {count}", en: "Box {count}" },
  { key: 'adventure.tabla1.early.explainboth6', context: 'aventura', parameters: {}, es: "Uno por seis es lo mismo que seis por uno. Son seis manzanas.", pt: "Um vezes seis é igual a seis vezes um. São seis maçãs.", en: "One times six is the same as six times one. There are six apples." },
  { key: 'adventure.tabla1.early.explainboth7', context: 'aventura', parameters: {}, es: "Uno por siete es lo mismo que siete por uno. Son siete manzanas.", pt: "Um vezes sete é igual a sete vezes um. São sete maçãs.", en: "One times seven is the same as seven times one. There are seven apples." },
  { key: 'adventure.tabla1.early.explainboth8', context: 'aventura', parameters: {}, es: "Uno por ocho es lo mismo que ocho por uno. Son ocho manzanas.", pt: "Um vezes oito é igual a oito vezes um. São oito maçãs.", en: "One times eight is the same as eight times one. There are eight apples." },
  { key: 'adventure.tabla1.early.explainboth9', context: 'aventura', parameters: {}, es: "Uno por nueve es lo mismo que nueve por uno. Son nueve manzanas.", pt: "Um vezes nove é igual a nove vezes um. São nove maçãs.", en: "One times nine is the same as nine times one. There are nine apples." },
  { key: 'adventure.tabla1.early.explainboth10', context: 'aventura', parameters: {}, es: "Uno por diez es lo mismo que diez por uno. Son diez manzanas.", pt: "Um vezes dez é igual a dez vezes um. São dez maçãs.", en: "One times ten is the same as ten times one. There are ten apples." },
  { key: 'adventure.tabla1.early.chooseriverrecipient', context: 'aventura', parameters: {}, es: 'Elige quién recibe la manzana.', pt: 'Escolha quem recebe a maçã.', en: 'Choose who catches the apple.' },
  { key: 'adventure.tabla1.early.millcapture', context: 'aventura', parameters: {}, es: 'Capturar manzana', pt: 'Pegar maçã', en: 'Catch an apple' },
  { key: "adventure.tabla1.early.quest6", context: 'aventura', parameters: {}, es: "Toca el árbol y recoge seis manzanas en la canasta.", pt: "Toque na árvore e recolha seis maçãs na cesta.", en: "Tap the tree to collect six apples in the basket." },
  { key: "adventure.tabla1.early.quest7", context: 'aventura', parameters: {}, es: "El cuervo escondió siete manzanas. Toca los escondites y luego toca cada manzana para guardarla.", pt: "O corvo escondeu sete maçãs. Toque nos esconderijos e depois em cada maçã para guardá-la.", en: "The crow hid seven apples. Tap the hiding spots, then tap each apple to collect it." },
  { key: 'adventure.tabla1.early.milltosack', context: 'aventura', parameters: {}, es: 'Al saco ↓', pt: 'Para o saco ↓', en: 'To sack ↓' },
  { key: 'adventure.tabla1.early.millstraight', context: 'aventura', parameters: {}, es: 'De largo →', pt: 'Em frente →', en: 'Straight →' },
  { key: 'adventure.tabla1.early.millsend', context: 'aventura', parameters: {}, es: 'Soltar manzana', pt: 'Soltar maçã', en: 'Release apple' },
  { key: "adventure.tabla1.early.quest8", context: 'aventura', parameters: {}, es: "Captura ocho manzanas del río y ponlas en el saco.", pt: "Pegue oito maçãs do rio e coloque-as no saco.", en: "Catch eight apples from the river and put them in the sack." },
  { key: "adventure.tabla1.early.quest9", context: 'aventura', parameters: {}, es: "El carro va muy cargado. Quita las manzanas que sobran y deja solo nueve.", pt: "O carrinho está muito carregado. Tire as maçãs que sobram e deixe só nove.", en: "The cart is too full. Remove the extra apples and leave only nine." },
  { key: "adventure.tabla1.early.quest10", context: 'aventura', parameters: {}, es: "Abre las cajitas y reúne diez manzanas en un solo regalo.", pt: "Abra as caixinhas e junte dez maçãs em um só presente.", en: "Open the little boxes and gather ten apples into one gift." },
  { key: "adventure.tabla1.early.explainquest6", context: 'aventura', parameters: {}, es: "Una canasta con seis manzanas: uno por seis.", pt: "Uma cesta com seis maçãs: um vezes seis.", en: "One basket with six apples: one times six." },
  { key: "adventure.tabla1.early.explainquest7", context: 'aventura', parameters: {}, es: "Una bolsa con siete manzanas: uno por siete.", pt: "Uma sacola com sete maçãs: um vezes sete.", en: "One bag with seven apples: one times seven." },
  { key: "adventure.tabla1.early.explainquest8", context: 'aventura', parameters: {}, es: "Un saco con ocho manzanas: uno por ocho.", pt: "Um saco com oito maçãs: um vezes oito.", en: "One sack with eight apples: one times eight." },
  { key: "adventure.tabla1.early.explainquest9", context: 'aventura', parameters: {}, es: "Un carro con nueve manzanas: uno por nueve.", pt: "Um carrinho com nove maçãs: um vezes nove.", en: "One cart with nine apples: one times nine." },
  { key: "adventure.tabla1.early.explainquest10", context: 'aventura', parameters: {}, es: "Un regalo con diez manzanas: uno por diez.", pt: "Um presente com dez maçãs: um vezes dez.", en: "One gift with ten apples: one times ten." },
  { key: "adventure.tabla1.early.questdivert", context: 'aventura', parameters: {}, es: "Compuerta hacia el saco", pt: "Comporta para o saco", en: "Gate toward the sack" },
  { key: "adventure.tabla1.early.questpass", context: 'aventura', parameters: {}, es: "Compuerta hacia el canal", pt: "Comporta para o canal", en: "Gate toward the canal" },
  { key: "adventure.tabla1.early.questsend", context: 'aventura', parameters: {}, es: "Soltar una manzana", pt: "Soltar uma maçã", en: "Release an apple" },
  { key: "adventure.tabla1.early.questundo", context: 'aventura', parameters: {}, es: "Deshacer", pt: "Desfazer", en: "Undo" },
  { key: "adventure.tabla1.early.questsearch", context: 'aventura', parameters: { count: 'number' }, es: "Buscar en el escondite {count}", pt: "Procurar no esconderijo {count}", en: "Search hiding place {count}" },
  { key: "adventure.tabla1.early.questempty", context: 'aventura', parameters: {}, es: "Aquí no hay manzana", pt: "Aqui não há maçã", en: "No apple here" },
  { key: "adventure.tabla1.early.questpack", context: 'aventura', parameters: { count: 'number' }, es: "Abrir una caja con {count} manzanas", pt: "Abrir uma caixa com {count} maçãs", en: "Open a box of {count} apples" },
  { key: "adventure.tabla1.early.questbruised", context: 'aventura', parameters: {}, es: "Quitar la manzana dañada", pt: "Tirar a maçã estragada", en: "Remove the bruised apple" },
  { key: "adventure.tabla1.early.questremove", context: 'aventura', parameters: { count: 'number' }, es: "Quitar manzana {count}", pt: "Tirar maçã {count}", en: "Remove apple {count}" },
  { key: "adventure.tabla1.early.questtake", context: 'aventura', parameters: { count: 'number' }, es: "Recoger manzana {count}", pt: "Pegar maçã {count}", en: "Collect apple {count}" },
  { key: "adventure.tabla1.early.questcount", context: 'aventura', parameters: { count: 'number' }, es: "Manzanas reunidas: {count}", pt: "Maçãs reunidas: {count}", en: "Apples collected: {count}" },
  { key: "adventure.tabla1.early.questretry", context: 'aventura', parameters: {}, es: "Mira tu grupo y ajústalo antes de continuar.", pt: "Olhe seu grupo e ajuste antes de continuar.", en: "Look at your group and adjust it before continuing." },
  { key: 'adventure.tabla1.early.questworlddone', context: 'aventura', parameters: {}, es: '¡Terminaste Mundo Manzana!', pt: 'Você terminou o Mundo Maçã!', en: 'You finished Apple World!' },
  { key: 'adventure.tabla1.early.questsectiondone', context: 'aventura', parameters: {}, es: '¡Bien hecho!', pt: 'Muito bem!', en: 'Well done!' },
  { key: 'adventure.tabla1.early.questallreviewed', context: 'aventura', parameters: {}, es: 'Repasaste la tabla del uno, de principio a fin.', pt: 'Você revisou a tabuada do um, do início ao fim.', en: 'You reviewed the ones table from start to finish.' },
  { key: 'adventure.tabla1.early.questnextsection', context: 'aventura', parameters: {}, es: 'Hay más por descubrir en Mundo Manzana.', pt: 'Ainda há mais para descobrir no Mundo Maçã.', en: 'There is more to discover in Apple World.' },
  { key: 'adventure.tabla1.early.crosseach', context: 'aventura', parameters: {}, es: "Lanza una manzana a cada persona.", pt: "Lance uma maçã para cada pessoa.", en: "Launch one apple to each person." },
  { key: 'adventure.tabla1.early.explaincrossfive', context: 'aventura', parameters: {}, es: "Una persona recogió cinco manzanas: uno por cinco.", pt: "Uma pessoa pegou cinco maçãs: um vezes cinco.", en: "One person caught five apples: one times five." },
  { key: 'adventure.tabla1.early.explaincrosseach', context: 'aventura', parameters: {}, es: "Cinco personas recogieron una manzana cada una: cinco por uno.", pt: "Cinco pessoas pegaram uma maçã cada: cinco vezes um.", en: "Five people caught one apple each: five times one." },
  { key: 'adventure.tabla1.early.landing', context: 'aventura', parameters: {"count": "number"}, es: "Bandeja {count} de la otra orilla", pt: "Bandeja {count} da outra margem", en: "Tray {count} across the river" },
  { key: 'adventure.tabla1.early.reviewprompt', context: 'aventura', parameters: {}, es: "Repasemos. Elige la respuesta.", pt: "Vamos revisar. Escolha a resposta.", en: "Let’s review. Choose the answer." },
  { key: 'adventure.tabla1.early.continuewith', context: 'aventura', parameters: {"factor": "number"}, es: "Seguir con el {factor}", pt: "Continuar com o {factor}", en: "Continue with {factor}" },
  { key: 'adventure.tabla1.early.plate', context: 'aventura', parameters: {"count": "number"}, es: "Plato con {count} manzanas", pt: "Prato com {count} maçãs", en: "Plate with {count} apples" },
  { key: 'adventure.tabla1.early.add', context: 'aventura', parameters: {}, es: "Poner una manzana", pt: "Colocar uma maçã", en: "Add one apple" },
  { key: 'adventure.tabla1.early.remove', context: 'aventura', parameters: {}, es: "Quitar una manzana", pt: "Tirar uma maçã", en: "Remove one apple" },
  { key: 'adventure.tabla1.early.groupone', context: 'aventura', parameters: {}, es: "Esto es un grupo de uno", pt: "Isto é um grupo de um", en: "This is a group of one" },
  { key: 'adventure.tabla1.early.left', context: 'aventura', parameters: {}, es: "Dos grupos de uno", pt: "Dois grupos de um", en: "Two groups of one" },
  { key: 'adventure.tabla1.early.right', context: 'aventura', parameters: {}, es: "Un grupo de dos", pt: "Um grupo de dois", en: "One group of two" },
  { key: 'adventure.tabla1.early.tray', context: 'aventura', parameters: {}, es: "Devolver manzana a la bandeja", pt: "Devolver maçã à bandeja", en: "Return apple to the tray" },
  { key: 'adventure.tabla1.early.basket', context: 'aventura', parameters: {"count": "number"}, es: "Canasta {count}", pt: "Cesta {count}", en: "Basket {count}" },
  { key: 'adventure.tabla1.early.apple', context: 'aventura', parameters: {"count": "number"}, es: "Manzana {count}", pt: "Maçã {count}", en: "Apple {count}" },
  { key: 'adventure.tabla1.early.retryone', context: 'aventura', parameters: {}, es: "Mira el plato e inténtalo de nuevo.", pt: "Olhe o prato e tente de novo.", en: "Look at the plate and try again." },
  { key: 'adventure.tabla1.early.retrytwo', context: 'aventura', parameters: {}, es: "Mira las canastas e inténtalo de nuevo.", pt: "Olhe as cestas e tente de novo.", en: "Look at the baskets and try again." },
  { key: 'adventure.tabla1.early.retrybaskets', context: 'aventura', parameters: {}, es: 'Revisa cómo pusiste las manzanas.', pt: 'Confira como colocou as maçãs.', en: 'Check how you placed the apples.' },
  { key: 'adventure.tabla1.action.prompt.one', context: 'aventura', parameters: {}, es: 'Pon 1 manzana en el plato', pt: 'Coloque 1 maçã no prato', en: 'Put 1 apple on the plate' },
  { key: 'adventure.tabla1.action.prompt.many', context: 'aventura', parameters: { count: 'number' }, es: 'Pon {count} manzanas en el plato', pt: 'Coloque {count} maçãs no prato', en: 'Put {count} apples on the plate' },
  { key: 'adventure.tabla1.action.add', context: 'aventura', parameters: {}, es: 'Poner 1 manzana', pt: 'Colocar 1 maçã', en: 'Add 1 apple' },
  { key: 'adventure.tabla1.action.remove', context: 'aventura', parameters: {}, es: 'Quitar 1', pt: 'Tirar 1', en: 'Remove 1' },
  { key: 'adventure.tabla1.action.done', context: 'aventura', parameters: { count: 'number' }, es: '¡Listo! Ya tienes 1 grupo de {count}.', pt: 'Pronto! Você tem 1 grupo de {count}.', en: 'Ready! You have 1 group of {count}.' },
  { key: 'adventure.tabla1.exit', context: 'accesibilidad', parameters: {}, es: 'Volver después', pt: 'Voltar depois', en: 'Come back later' }
];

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
  , 'celebration.title', 'celebration.continue', 'wardrobe.title', 'wardrobe.equip', 'wardrobe.remove', 'wardrobe.empty', 'wardrobe.mute', 'editorial.audio.missing',
  ...REQUEST_159_ADVENTURE_ENTRIES.map((entry) => entry.key),
  ...REQUEST_160_ENTRIES.map((entry) => entry.key),
  ...REQUEST_262_TABLA1_ENTRIES.map((entry) => entry.key)
]);

const REQUEST_74_ES = [
  { key: 'celebration.title', locale: 'es-419', text: '¡Nuevo logro!', context: 'celebración', parameters: {}, audio_id: 'evento_premio_estrella' },
  { key: 'celebration.continue', locale: 'es-419', text: 'Continuar', context: 'celebración', parameters: {} },
  { key: 'wardrobe.title', locale: 'es-419', text: 'Vestuario de Múltiplo', context: 'vestuario', parameters: {} },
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
  ...REQUEST_74_ES,
  ...REQUEST_159_ADVENTURE_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'es-419', text: entry.es, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) })),
  ...REQUEST_160_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'es-419', text: entry.es, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) })),
  ...REQUEST_262_TABLA1_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'es-419', text: entry.es, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) }))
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
  { key: 'adult.access.network', locale: 'pt-BR', text: 'Não há conexão com o acesso. Você pode jogar grátis sem perder seu progresso.', context: 'identidade', parameters: {} },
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
  ...REQUEST_74_ES.map((entry) => Object.freeze({ ...entry, locale: 'pt-BR', text: ({ 'celebration.title': 'Nova conquista!', 'celebration.continue': 'Continuar', 'wardrobe.title': 'Guarda-roupa do Múltiplo', 'wardrobe.equip': 'Vestir', 'wardrobe.remove': 'Tirar', 'wardrobe.empty': 'Ainda não há acessórios desbloqueados.', 'wardrobe.mute': 'Silenciar celebração', 'editorial.audio.missing': 'O áudio não está disponível; você pode continuar lendo.' })[entry.key] })),
  ...REQUEST_159_ADVENTURE_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'pt-BR', text: entry.pt, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) })),
  ...REQUEST_160_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'pt-BR', text: entry.pt, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) })),
  ...REQUEST_262_TABLA1_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'pt-BR', text: entry.pt, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) }))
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
  { key: 'adult.access.network', locale: 'en-US', text: 'There is no connection to access. You can play for free without losing your progress.', context: 'identidad', parameters: {} },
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
  ...REQUEST_74_ES.map((entry) => Object.freeze({ ...entry, locale: 'en-US', text: ({ 'celebration.title': 'New achievement!', 'celebration.continue': 'Continue', 'wardrobe.title': "Múltiplo's wardrobe", 'wardrobe.equip': 'Equip', 'wardrobe.remove': 'Remove', 'wardrobe.empty': 'No accessories unlocked yet.', 'wardrobe.mute': 'Mute celebration', 'editorial.audio.missing': 'Audio is unavailable; you can continue reading.' })[entry.key] })),
  ...REQUEST_159_ADVENTURE_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'en-US', text: entry.en, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) })),
  ...REQUEST_160_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'en-US', text: entry.en, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) })),
  ...REQUEST_262_TABLA1_ENTRIES.map((entry) => Object.freeze({ key: entry.key, locale: 'en-US', text: entry.en, context: entry.context, parameters: Object.freeze({ ...entry.parameters }) }))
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

const LANGUAGE_FLAGS = Object.freeze([
  { locale: 'en-US', file: 'us.svg' },
  { locale: 'es-419', file: 'es.svg' },
  { locale: 'pt-BR', file: 'br.svg' }
]);

export function renderLanguageSelector(container, { runtime, onSelect = () => {} } = {}) {
  if (!container) return null;
  const model = createLanguageSelectorModel({ runtime });
  const group = document.createElement('div');
  group.className = 'language-flags';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', ({ 'en-US': 'Choose language', 'es-419': 'Seleccionar idioma', 'pt-BR': 'Selecionar idioma' })[runtime.effectiveLocale()]);
  for (const { locale, file } of LANGUAGE_FLAGS) {
    const option = model.find((item) => item.locale === locale);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'language-flag';
    button.dataset.locale = locale;
    button.disabled = option.disabled;
    button.setAttribute('aria-label', option.label);
    button.setAttribute('aria-pressed', String(option.selected));
    button.title = option.label;
    const flag = document.createElement('img');
    flag.src = new URL(`../assets/flags/${file}`, import.meta.url).href;
    flag.alt = '';
    flag.width = 30;
    flag.height = 20;
    button.append(flag);
    button.addEventListener('click', () => {
      const hadFocus = document.activeElement === button;
      if (runtime.setLanguage(locale)) {
        onSelect(locale);
        if (hadFocus) container.querySelector(`[data-locale="${locale}"]`)?.focus({ preventScroll: true });
      }
    });
    group.append(button);
  }
  container.replaceChildren(group);
  return group;
}
