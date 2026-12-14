/** Contrato estricto para la actividad de producto introducida por #135. */

const PRODUCT_INTERACTION = 'multiplication-choice-v1';
const PRODUCT_TEMPLATE = 'multiplicacion-template-1';

const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const isFactor = (value) => Number.isInteger(value) && value >= 1 && value <= 10;

/**
 * Solo los planes v2 con el payload completo de #135 activan el adaptador.
 * La comprobación deliberadamente no usa fase, índice ni texto visible.
 */
export function isSupportedProductActivity(activity, planVersion = 2) {
  const payload = activity?.payload;
  if (planVersion !== 2 || !isRecord(activity) || activity.family !== 'multiplicacion' || activity.templateId !== PRODUCT_TEMPLATE || activity.interaction !== PRODUCT_INTERACTION || !isRecord(payload)) return false;
  if (!isFactor(payload.a) || !isFactor(payload.b) || payload.product !== payload.a * payload.b || payload.expression !== `${payload.a} × ${payload.b}`) return false;
  return Array.isArray(payload.options) && payload.options.length === 3 && new Set(payload.options).size === 3 && payload.options.every((value) => Number.isInteger(value) && value >= 1 && value <= 100) && payload.options.includes(payload.product);
}

export function evaluateProductAnswer(activity, value, planVersion = 2) {
  if (!isSupportedProductActivity(activity, planVersion)) return { applicable: false, correct: false };
  return { applicable: true, correct: Number(value) === activity.payload.product, answer: activity.payload.product };
}

export const PRODUCT_ACTIVITY_CONTRACT = Object.freeze({ interaction: PRODUCT_INTERACTION, templateId: PRODUCT_TEMPLATE });
