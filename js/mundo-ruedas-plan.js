const brief = [
  ['bike-one','monocycle','wheel','bicycle','wheel', ['Taller de bicis','Bike workshop','Oficina de bicicletas'], ['Pon una rueda en cada monociclo.','Put one wheel on each unicycle.','Coloque uma roda em cada monociclo.'], ['Pon dos ruedas en la bicicleta.','Put two wheels on the bicycle.','Coloque duas rodas na bicicleta.']],
  ['bike-two','bicycle','wheel',null,null,['Dos bicis','Two bicycles','Duas bicicletas'],['Pon dos ruedas en cada bici.','Put two wheels on each bicycle.','Coloque duas rodas em cada bicicleta.']],
  ['weights','bar-end','disk','disk-pair','disk',['El gimnasio','The gym','A academia'],['Pon tres discos a cada lado de la barra.','Put three plates on each end of the bar.','Coloque três anilhas de cada lado da barra.'],['Junta los discos en tres pares del mismo color.','Group the plates into three matching pairs.','Junte as anilhas em três pares da mesma cor.']],
  ['bakery','tray','bread','bread-box','bread',['La panadería','The bakery','A padaria'],['Pon cuatro panes en cada bandeja.','Put four rolls on each tray.','Coloque quatro pães em cada bandeja.'],['Pon dos panes en cada caja.','Put two rolls in each box.','Coloque dois pães em cada caixa.']],
  ['nursery','planter','seed','pot','seed',['La granja','The farm','A fazenda'],['Siembra cinco semillas en cada jardinera.','Plant five seeds in each planter.','Plante cinco sementes em cada jardineira.'],['Siembra dos semillas en cada maceta.','Plant two seeds in each pot.','Plante duas sementes em cada vaso.']],
  ['train','train-car','wheel','shop-cart','wheel',['La estación','The station','A estação'],['Pon seis ruedas en cada vagón.','Fit six wheels on each train car.','Coloque seis rodas em cada vagão.'],['Pon un par de ruedas en cada carrito del taller.','Put a pair of wheels in each workshop cart.','Coloque um par de rodas em cada carrinho da oficina.']],
  ['school','pencil-case','pencil','pencil-holder','pencil',['El colegio','School','A escola'],['Guarda siete lápices en cada estuche.','Put seven pencils in each pencil case.','Guarde sete lápis em cada estojo.'],['Reparte dos lápices en cada portalápices.','Put two pencils in each pencil cup.','Coloque dois lápis em cada porta-lápis.']],
  ['theatre','light-panel','light','mirror','light',['El teatro','The theater','O teatro'],['Pon ocho focos en cada panel.','Put eight lights on each panel.','Coloque oito lâmpadas em cada painel.'],['Pon dos luces junto a cada espejo.','Put two lights by each mirror.','Coloque duas luzes ao lado de cada espelho.']],
  ['truck','truck-side','wheel','wheel-pair','wheel',['La tractomula','The big rig','A carreta'],['Pon nueve ruedas a cada lado de la tractomula.','Put nine wheels on each side of the big rig.','Coloque nove rodas de cada lado da carreta.'],['Organiza las ruedas en nueve pares.','Sort the wheels into nine pairs.','Organize as rodas em nove pares.']],
  ['museum','bone-row','bone','bone-pair','bone',['El museo','The museum','O museu'],['Coloca diez huesos en cada fila de la exposición.','Put ten bones in each display row.','Coloque dez ossos em cada fileira da exposição.'],['Junta los huesos en diez pares.','Group the bones into ten pairs.','Junte os ossos em dez pares.']],
];
const freeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const nested of Object.values(value)) freeze(nested);
    Object.freeze(value);
  }
  return value;
};
const fact = (a, b) => ({a, b, expression: a + ' × ' + b, answer: a * b});
const layout = (groups, perGroup, container, item) => ({
  groups, perGroup, container, item, expression: fact(groups, perGroup).expression,
});
export const WHEELS_ROUNDS = freeze(brief.map(([scene,dContainer,dItem,iContainer,iItem],index) => {
  const factor = index + 1;
  return {
    factor, scene,
    direct: layout(2, factor, dContainer, dItem),
    inverse: factor === 2 ? null : layout(factor, 2, iContainer, iItem),
  };
}));
export function getWheelsRound(n) {
  return Number.isInteger(n) ? WHEELS_ROUNDS[n - 1] ?? null : null;
}
export function wheelsRoundText(n, locale = 'es-419') {
  if (!getWheelsRound(n)) return null;
  const [,,,,,title,direct,inverse] = brief[n - 1];
  const lang = String(locale).toLowerCase().split('-')[0];
  const i = lang === 'en' ? 1 : lang === 'pt' ? 2 : 0;
  return {title: title[i], direct: direct[i], inverse: inverse?.[i] ?? null};
}
export function isWheelsGroupingCorrect(value, counts) {
  return Boolean(value && Array.isArray(counts) && counts.length === value.groups &&
    Array.from(counts).every(count => count === value.perGroup));
}
export function wheelsCountingSteps(value, round) {
  if (!value) return [];
  const factor = typeof round === 'number' ? round : round?.factor ?? value.groups * value.perGroup / 2;
  const rows = Array.from({length:value.groups}, (_, group) =>
    Array.from({length:value.perGroup}, (_, index) => ({group,index})));
  if (factor === 1) {
    // First round is a one-to-one demonstration in both orientations.
    return rows.flat().map((cell,index) => ({total:index + 1,cells:[cell]}));
  }
  const pairs = value.groups === 2 && factor !== 2
    ? Array.from({length:value.perGroup}, (_, index) => rows.map(row => row[index]))
    : rows;
  return pairs.map((cells,index) => ({total:2 * (index + 1),cells}));
}
function shuffle(values, seed) {
  let state = 2166136261;
  for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619) >>> 0;
  if (!state) state = 1;
  const result = values.slice();
  for (let i = result.length - 1; i > 0; i--) {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    const j = (state >>> 0) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function wheelsReviewFacts(n, seed = 0) {
  if (!getWheelsRound(n)) return [];
  const current = [fact(2,n), ...(n === 2 ? [] : [fact(n,2)])];
  const prior = Array.from({length:n - 1}, (_, i) => fact(2,i + 1));
  return [...current, ...shuffle(prior, 'review:' + seed + ':' + n).slice(0, (n < 5 ? 3 : 5) - current.length)];
}
export function wheelsFinalFacts(seed = 0) {
  return shuffle(WHEELS_ROUNDS.map(({factor}) => fact(2,factor)), 'final:' + seed);
}
const patterns = [[2,2,2],[7,1,2],[-4,38,1],[3,11,3],[-6,57,2],[5,18,1],[-9,88,3]];
export function wheelsSeries(n, seed = 0) {
  if (!Number.isInteger(n) || n < 3 || n > 9) return null;
  const [step, base, hole] = patterns[n - 3];
  const start = base + (n === 3 ? 0 : shuffle([0,1,2,3,4], 'series:' + seed + ':' + n)[0]);
  const values = Array.from({length:5}, (_, i) => start + step * i);
  const answer = values[hole];
  values[hole] = null;
  return {values, hole, answer, step, direction: step > 0 ? 'ascending' : 'descending'};
}
export function wheelsRoundPlan(n, seed = 0) {
  const round = getWheelsRound(n);
  return round && {...round, review:wheelsReviewFacts(n,seed), series:wheelsSeries(n,seed), final:n === 10 ? wheelsFinalFacts(seed) : null};
}
export function answerWheelsFinal(facts, completed, answer) {
  const next = facts[completed] ?? null;
  const correct = Boolean(next && (typeof answer === 'number' || (typeof answer === 'string' && /^\d+$/.test(answer.trim()))) && Number(answer) === next.answer);
  const count = completed + Number(correct);
  return {correct, completed:count, bones:count * 2, done:count === facts.length};
}
