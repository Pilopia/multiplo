import { validateSeriesActivity } from './activity-catalog.js';

const SERIES_FAMILY = 'series-conteo';

const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));

export function isSupportedSeriesActivity(activity, planVersion = 2) {
  return planVersion === 2 && isRecord(activity) && activity.family === SERIES_FAMILY
    && isRecord(activity.payload) && validateSeriesActivity(activity.payload);
}

export function completeSeriesPayload(payload) {
  if (!isRecord(payload) || !validateSeriesActivity(payload)) return null;
  return payload.terms.map((term) => term === null ? payload.answer : term);
}

export function createSeriesOptions(payload) {
  const complete = completeSeriesPayload(payload);
  if (!complete) return [];
  const candidates = [payload.answer, payload.answer - payload.step, payload.answer + payload.step, ...complete];
  return [...new Set(candidates.filter((value) => Number.isInteger(value) && value >= 1 && value <= 100))]
    .slice(0, 3);
}

function deterministicShuffle(values, seed = '') {
  const result = [...values];
  let state = 2166136261;
  for (const character of String(seed)) {
    state ^= character.codePointAt(0);
    state = Math.imul(state, 16777619);
  }
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = Math.imul(state ^ state >>> 16, 2246822519);
    const swap = (state >>> 0) % (index + 1);
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function createSeriesAnswerState(activity) {
  if (!isSupportedSeriesActivity(activity)) return null;
  const complete = completeSeriesPayload(activity.payload);
  return {
    status: 'pending',
    selected: null,
    value: null,
    terms: activity.payload.direction === 'descendente'
      ? deterministicShuffle(complete, activity.seed)
      : null
  };
}

export function moveSeriesTerm(state, index, delta) {
  if (!state || !Array.isArray(state.terms) || !Number.isInteger(index) || !Number.isInteger(delta)) return null;
  const target = index + delta;
  if (index < 0 || index >= state.terms.length || target < 0 || target >= state.terms.length) return false;
  [state.terms[index], state.terms[target]] = [state.terms[target], state.terms[index]];
  state.selected = target;
  state.status = 'pending';
  return true;
}

export function moveSeriesTermTo(state, from, to) {
  if (!state || !Array.isArray(state.terms) || !Number.isInteger(from) || !Number.isInteger(to)) return null;
  if (from < 0 || from >= state.terms.length || to < 0 || to >= state.terms.length) return false;
  if (from === to) return false;
  const direction = from < to ? 1 : -1;
  for (let index = from; index !== to; index += direction) moveSeriesTerm(state, index, direction);
  return true;
}

export function evaluateSeriesAnswer(activity, state, value) {
  if (!isSupportedSeriesActivity(activity) || !state) return { applicable: false, correct: false };
  const payload = activity.payload;
  const solution = completeSeriesPayload(payload);
  const candidate = payload.direction === 'descendente' ? state.terms : Number(value);
  const correct = payload.direction === 'descendente'
    ? Array.isArray(candidate) && candidate.length === solution.length && candidate.every((term, index) => term === solution[index])
    : Number(candidate) === payload.answer && solution[payload.gapIndex] === Number(candidate);
  return { applicable: true, correct, answer: payload.answer, direction: payload.direction, step: payload.step };
}

export const SERIES_ACTIVITY_CONTRACT = Object.freeze({ family: SERIES_FAMILY, interactions: Object.freeze(['select', 'move']) });
