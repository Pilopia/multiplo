// Product catalog for #266. All coordinates use the same piece identity in both layouts.
const scenes = [
  ['island', 'tower', 'light', null, [
    'Enciende una luz en cada una de las tres torres.',
    'Turn on one light in each of the three towers.',
    'Acenda uma luz em cada uma das três torres.',
  ]],
  ['bakery', 'plate', 'bread', 'plate', [
    'Pon dos panes en cada uno de los tres platos.',
    'Put two bread rolls on each of the three plates.',
    'Coloque dois pães em cada um dos três pratos.',
  ]],
  ['nests', 'nest', 'egg', null, [
    'Pon tres huevos en cada uno de los tres nidos.',
    'Put three eggs in each of the three nests.',
    'Coloque três ovos em cada um dos três ninhos.',
  ], 'chick'],
  ['canoes', 'canoe', 'paddle', 'rack', [
    'Pon cuatro remos en cada una de las tres canoas.',
    'Put four paddles in each of the three canoes.',
    'Coloque quatro remos em cada uma das três canoas.',
  ]],
  ['ships', 'ship', 'window-light', 'light-group', [
    'Enciende cinco ventanitas en cada una de las tres naves.',
    'Light up five windows on each of the three ships.',
    'Acenda cinco janelinhas em cada uma das três naves.',
  ]],
  ['hives', 'hive', 'honey-cell', 'cell-group', [
    'Completa seis celdas en cada una de las tres colmenas.',
    'Fill six cells in each of the three hives.',
    'Preencha seis células em cada uma das três colmeias.',
  ], 'buzz'],
  ['library', 'shelf', 'book', 'book-cart', [
    'Pon siete libros en cada uno de los tres estantes.',
    'Put seven books on each of the three shelves.',
    'Coloque sete livros em cada uma das três prateleiras.',
  ]],
  ['octopuses', 'octopus', 'arm', 'arm-group', [
    'Haz visibles los ocho brazos de cada uno de los tres pulpos.',
    'Reveal all eight arms on each of the three octopuses.',
    'Mostre os oito braços de cada um dos três polvos.',
  ]],
  ['percussion', 'percussion-panel', 'stage-light', 'light-row', [
    'Enciende nueve luces en cada uno de los tres paneles.',
    'Turn on nine lights on each of the three panels.',
    'Acenda nove luzes em cada um dos três painéis.',
  ], 'drumroll'],
  ['stampede', 'herd', 'horse', 'horse-group', [
    'Reúne diez caballos en cada uno de los tres grupos.',
    'Gather ten horses in each of the three groups.',
    'Reúna dez cavalos em cada um dos três grupos.',
  ], 'stampede'],
];
const TABLE = 3;
const LANGS = Object.freeze({es: 0, en: 1, pt: 2});
const wordIndex = locale => LANGS[String(locale).toLowerCase().split('-')[0]] ?? 0;
const fact = (a,b) => Object.freeze({a,b,answer:a*b,expression:a+' × '+b});
const layout = (groups,perGroup,container,item) => Object.freeze({groups,perGroup,container,item});

export const TRIO_ROUNDS = Object.freeze(scenes.map(([scene,container,item,inverseContainer,prompt,effect],index) => {
  const factor = index + 1;
  return Object.freeze({
    factor, scene, item, prompt:Object.freeze(prompt), effect:effect ?? null,
    fact:fact(TABLE,factor),
    direct:layout(TABLE,factor,container,item),
    inverse:inverseContainer ? layout(factor,TABLE,inverseContainer,item) : null,
  });
}));
export const getTrioRound = factor => Number.isInteger(factor) ? TRIO_ROUNDS[factor-1] ?? null : null;
export const trioRoundPrompt = (factor,locale='es-419') => getTrioRound(factor)?.prompt[wordIndex(locale)] ?? null;
export const trioFinalPrompt = (locale='es-419') => [
  'Último reto: lleva los caballos al establo',
  'Final challenge: bring the horses into the stable',
  'Último desafio: leve os cavalos para o estábulo',
][wordIndex(locale)];

export function trioGroupingCorrect(factor,counts) {
  return Boolean(getTrioRound(factor) && Array.isArray(counts) && counts.length === TABLE
    && Array.from(counts).every(count => count === factor));
}

export function trioLayouts(factor) {
  const round = getTrioRound(factor);
  if (!round) return null;
  const direct = Array.from({length:TABLE},(_,group) =>
    Array.from({length:factor},(_,index) => ({id:group*factor+index,group,index,item:round.item})));
  const inverse = round.inverse ? Array.from({length:factor},(_,group) =>
    direct.map((row,index) => ({id:row[group].id,group,index,item:round.item}))) : null;
  return {direct,inverse};
}

// For the direct 3×n arrangement, light a column of three. The transposed
// arrangement uses that exact same trio as a row; never change pieces to rebundle.
export function trioCountingSteps(factor,orientation='direct') {
  const layouts = trioLayouts(factor);
  if (!layouts || !['direct','inverse'].includes(orientation) || !layouts[orientation]) return [];
  const {direct,inverse} = layouts;
  const beats = factor === 1 ? direct : orientation === 'inverse' ? inverse :
    Array.from({length:factor},(_,i)=>direct.map(row=>row[i]));
  let total=0;
  return beats.map(cells=>({total:total+=cells.length,cells}));
}

function shuffled(values,seed) {
  let s=2166136261;
  for (const ch of String(seed)) s=Math.imul(s ^ ch.charCodeAt(0),16777619)>>>0;
  const result=[...values];
  for (let i=result.length-1;i>0;i--) {
    s=(Math.imul(s,1664525)+1013904223)>>>0;
    const j=Math.floor(s/4294967296*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function trioReviewFacts(factor,seed=0) {
  const round=getTrioRound(factor);
  if (!round) return [];
  const prior=shuffled(TRIO_ROUNDS.slice(0,factor-1).map(r=>r.fact), 'review:'+seed+':'+factor);
  const current=[round.fact,...(round.inverse?[fact(factor,TABLE)]:[])];
  return [...current,...prior.slice(0,(factor<5?3:5)-current.length)];
}
export function trioFinalFacts(seed=0) {
  const result=shuffled(TRIO_ROUNDS.map(r=>r.fact),'final:'+seed);
  // Even an unlucky seed must not turn the final challenge into a recital.
  if (result.every((f,i)=>f.b===i+1)) result.push(result.shift());
  return result;
}

const patterns=[[3,3,2],[-3,21,1],[4,2,3],[-6,38,2],[5,9,1],[-4,29,3],[7,6,2]];
export function trioSeries(factor,seed=0) {
  if (!Number.isInteger(factor) || factor<3 || factor>9) return null;
  const [step,base,hole]=patterns[factor-3];
  const start=base+(factor===3?0:shuffled([0,1,2,3], 'series:'+seed+':'+factor)[0]);
  const values=Array.from({length:5},(_,i)=>i===hole?null:start+i*step);
  return {values,hole,answer:start+hole*step,step,direction:step>0?'ascending':'descending'};
}
export function trioRoundPlan(factor,seed=0) {
  const round=getTrioRound(factor);
  return round && {...round,review:trioReviewFacts(factor,seed),series:trioSeries(factor,seed),
    final:factor===10?trioFinalFacts(seed):null};
}
