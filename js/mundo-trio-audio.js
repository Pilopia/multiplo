import { getTrioRound, trioRoundPrompt, trioFinalPrompt, trioRoundPlan } from './mundo-trio-plan.js';

export const TRIO_AUDIO_LOCALES = Object.freeze(['es-419', 'en-US', 'pt-BR']);
export const TRIO_FINAL_DONE = Object.freeze(['¡Terminaste Mundo Trío!', 'You finished Trio World!', 'Você terminou o Mundo dos Trios!']);
const language = locale => ({es:0,en:1,pt:2})[String(locale).toLowerCase().split('-')[0]] ?? 0;
const explain = [
  ['Hay tres torres con una luz en cada una.', 'There are three towers with one light on each.', 'Há três torres com uma luz em cada uma.'],
  ['Hay tres platos con dos panes en cada uno.', 'There are three plates with two bread rolls on each.', 'Há três pratos com dois pães em cada um.'],
  ['Hay tres nidos con tres huevos en cada uno.', 'There are three nests with three eggs in each.', 'Há três ninhos com três ovos em cada um.'],
  ['Hay tres canoas con cuatro remos en cada una.', 'There are three canoes with four paddles in each.', 'Há três canoas com quatro remos em cada uma.'],
  ['Hay tres naves con cinco ventanitas encendidas en cada una.', 'There are three ships with five lit windows on each.', 'Há três naves com cinco janelinhas acesas em cada uma.'],
  ['Hay tres colmenas con seis celdas llenas en cada una.', 'There are three hives with six filled cells in each.', 'Há três colmeias com seis células cheias em cada uma.'],
  ['Hay tres estantes con siete libros en cada uno.', 'There are three shelves with seven books on each.', 'Há três prateleiras com sete livros em cada uma.'],
  ['Hay tres pulpos con ocho brazos cada uno.', 'There are three octopuses with eight arms each.', 'Há três polvos com oito braços cada um.'],
  ['Hay tres paneles con nueve luces encendidas en cada uno.', 'There are three panels with nine lights on each.', 'Há três painéis com nove luzes acesas em cada um.'],
  ['Hay tres grupos con diez caballos en cada uno.', 'There are three groups with ten horses in each.', 'Há três grupos com dez cavalos em cada um.'],
];
const numbers = [
  ['uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez'],
  ['one','two','three','four','five','six','seven','eight','nine','ten'],
  ['um','dois','três','quatro','cinco','seis','sete','oito','nove','dez'],
];

export function trioNarration(phase, factor, locale = 'es-419') {
  const i = language(locale), round = getTrioRound(factor), n = numbers[i][factor - 1];
  switch (phase) {
    case 'arrange': return round ? {id:'mt_prompt_' + factor, text:trioRoundPrompt(factor,locale)} : null;
    case 'explain': return round ? {id:'mt_explain_' + factor, text:explain[factor - 1][i] + [' ¡Contemos!', " Let's count!", ' Vamos contar!'][i]} : null;
    case 'compare': return round?.inverse ? {id:'mt_equal_' + factor, text:[`Tres por ${n} es lo mismo que ${n} por tres.`, `Three times ${n} is the same as ${n} times three.`, `Três vezes ${n} é o mesmo que ${n} vezes três.`][i]} : null;
    case 'final-intro': return {id:'mt_final_intro', text:trioFinalPrompt(locale)};
    case 'complete': return {id:'mt_final_done', text:TRIO_FINAL_DONE[i]};
    default: return null;
  }
}

export function trioNarrationBatch() {
  return TRIO_AUDIO_LOCALES.flatMap(locale => [
    ...Array.from({length:10}, (_,i) => ['arrange','explain','compare'].map(phase => trioNarration(phase,i+1,locale))).flat().filter(Boolean),
    trioNarration('final-intro',10,locale), trioNarration('complete',10,locale)
  ].map(({id,text}) => ({locale,audioId:id,text})));
}

// Existing editorial takes; select by the ordinal of a question, not render/replay.
const successClips = Object.freeze([
  ['evento_acierto_01','¡Muy bien! ¡Lo lograste!','Well done! You did it!','Muito bem! Você conseguiu!'],
  ['evento_acierto_02','¡Excelente trabajo!','Excellent work!','Excelente trabalho!'],
  ['evento_acierto_03','¡Lo pensaste muy bien!','You thought that through so well!','Você pensou muito bem!'],
  ['evento_acierto_04','¡Sí! ¡Esa es la respuesta!',"Yes! That's the answer!",'Isso! Essa é a resposta!'],
  ['evento_acierto_05','¡Genial! ¡Vamos por otra!',"Awesome! Let's try another one!",'Ótimo! Vamos para a próxima!'],
  ['evento_acierto_06','¡Lo descubriste!','You figured it out!','Você descobriu!'],
]);
const spanishSuccess = [successClips[0], ['mm_acierto02','¡Es correcto!'], ['mm_acierto03','¡Fantástico!']];
export function trioSuccessOrdinal(state) {
  let ordinal = 0;
  for (let n = 1; n < state.factor; n++) ordinal += 1 + trioRoundPlan(n,state.seed).review.length;
  if (state.phase === 'review') ordinal += 1 + state.reviewIndex;
  if (state.phase === 'stable') ordinal += 1 + trioRoundPlan(state.factor,state.seed).review.length + state.finalIndex;
  return ordinal;
}
export function trioSuccessCue(ordinal, locale) {
  const i = language(locale), list = i === 0 ? spanishSuccess : successClips;
  const clip = list[ordinal % list.length];
  return {id:clip[0],text:clip[i+1],show:ordinal % 5};
}
