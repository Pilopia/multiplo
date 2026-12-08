/**
 * Feedback contextual de Múltiplo.
 *
 * Este módulo es deliberadamente puro y efímero: no conoce localStorage ni
 * cambia la evidencia evaluable de una pregunta. La pareja dirigida a×b se
 * conserva en todas las representaciones.
 */

export const FEEDBACK_STRATEGIES = Object.freeze(['groups', 'sum', 'count', 'array']);

export function createSupportState() {
  return {
    consecutiveErrors: 0,
    hintsUsed: 0,
    strategy: null,
    reinforcement: null,
    alternativeShown: false,
    returnedFromReinforcement: false,
    feedbackShown: false
  };
}

export function resetSupportState() {
  return createSupportState();
}

function validFactor(value) {
  return Number.isInteger(value) && value >= 1 && value <= 10;
}

export function isRepresentableAnswer(a, answer) {
  return validFactor(a) && Number.isInteger(answer) && answer > 0 && answer % a === 0 && answer / a <= 10;
}

export function createRepresentation(a, b, strategy = 'groups', answer = a * b) {
  if (!validFactor(a) || !validFactor(b) || !isRepresentableAnswer(a, answer)) return null;
  const groupSize = answer / a;
  const groups = Array.from({ length: a }, (_, index) => ({
    index,
    itemCount: groupSize,
    ariaLabel: `Grupo ${index + 1} con ${groupSize} manzanas`
  }));
  const sum = Array.from({ length: a }, () => groupSize).join(' + ');
  if (strategy === 'groups') return { strategy, a, b: groupSize, answer, groups, label: `${a} grupos de ${groupSize}` };
  if (strategy === 'sum') return { strategy, a, b: groupSize, answer, groups, sum, label: sum };
  if (strategy === 'count') return { strategy, a, b: groupSize, answer, groups, count: Array.from({ length: answer }, (_, i) => i + 1), label: `Cuenta ${answer} manzanas` };
  if (strategy === 'array') return { strategy, a, b: groupSize, answer, groups, rows: a, columns: groupSize, label: `Arreglo de ${a} filas y ${groupSize} columnas` };
  return null;
}

export function createRepresentationCatalog(a, b, answer = a * b) {
  return FEEDBACK_STRATEGIES
    .map((strategy) => createRepresentation(a, b, strategy, answer))
    .filter(Boolean);
}

export function createCommutativeRepresentation(a, b) {
  if (!validFactor(a) || !validFactor(b)) return null;
  return {
    ...createRepresentation(b, a, 'groups', a * b),
    strategy: 'commutative',
    label: `${b} grupos de ${a}`,
    ariaLabel: `Alternativa conmutativa: ${b} grupos de ${a}`
  };
}

export function createFirstErrorFeedback(a, b, selectedAnswer) {
  const correct = createRepresentationCatalog(a, b, a * b)[0];
  const selected = isRepresentableAnswer(a, selectedAnswer)
    ? createRepresentation(a, b, 'groups', selectedAnswer)
    : null;
  return {
    kind: 'first-error',
    text: selected
      ? 'Mira los grupos con calma. La pregunta sigue aquí y puedes intentarlo otra vez.'
      : 'Mira la forma de la pregunta con calma. Puedes intentarlo otra vez.',
    correct,
    selected,
    selectedAnswer,
    selectedRepresentable: Boolean(selected),
    commutative: null
  };
}

export function recordSupportAnswer(question, isCorrect) {
  if (!question.support) question.support = createSupportState();
  question.support.consecutiveErrors = isCorrect ? 0 : question.support.consecutiveErrors + 1;
  question.support.feedbackShown = true;
  return question.support;
}

export function getNextStrategy(current) {
  const index = FEEDBACK_STRATEGIES.indexOf(current);
  return FEEDBACK_STRATEGIES[(index + 1 + FEEDBACK_STRATEGIES.length) % FEEDBACK_STRATEGIES.length];
}

export function offerAlternativeSupport(question) {
  if (!question.support) question.support = createSupportState();
  if (question.support.consecutiveErrors < 2) return null;
  const strategy = getNextStrategy(question.support.strategy || 'groups');
  question.support.strategy = strategy;
  if (question.support.reinforcement) {
    question.support.reinforcement.strategy = strategy;
    question.support.reinforcement.representation = createRepresentation(question.a, question.b, strategy);
    return question.support.reinforcement;
  }
  const exercise = createReinforcementExercise(question.a, question.b);
  if (!exercise) return null;
  question.support.reinforcement = {
    strategy,
    representation: createRepresentation(question.a, question.b, strategy),
    exercise,
    exerciseId: `${exercise.a}x${exercise.b}:${strategy}`
  };
  return question.support.reinforcement;
}

function reinforcementPair(a, b) {
  const product = a * b;
  if (a !== b) return { a: b, b: a };
  for (let candidateA = 1; candidateA <= 10; candidateA += 1) {
    const candidateB = product / candidateA;
    if (Number.isInteger(candidateB) && candidateB <= 10 && (candidateA !== a || candidateB !== b)) {
      return { a: candidateA, b: candidateB };
    }
  }
  return null;
}

export function createReinforcementExercise(a, b) {
  const pair = reinforcementPair(a, b);
  if (!pair) return null;
  const product = a * b;
  const distractor = product === 1 ? 2 : product - 1;
  return {
    ...pair,
    product,
    prompt: `¿Cuánto es ${pair.a} × ${pair.b}?`,
    alternatives: [
      { value: product, isCorrect: true },
      { value: distractor, isCorrect: false },
      { value: product + 1, isCorrect: false }
    ],
    original: `${a}×${b}`
  };
}

export function useSupportStrategy(question, strategy) {
  if (!question.support) question.support = createSupportState();
  if (!FEEDBACK_STRATEGIES.includes(strategy)) return null;
  question.support.strategy = strategy;
  return createRepresentation(question.a, question.b, strategy);
}
