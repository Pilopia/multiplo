import {getTrioRound,trioRoundPlan,trioGroupingCorrect,trioFinalFacts} from './mundo-trio-plan.js';

const VERSION = 1;
const MAINS = ['arrange','explain','compare','question','review','series','final-intro','stable','complete'];
const init = (seed, factor=1) => ({
  version:VERSION, seed, factor, phase:'arrange', counts:[0,0,0],
  reviewIndex:0, finalIndex:0, feedback:null,
});
export function createTrioState(seed) {
  if (!Number.isSafeInteger(seed)) throw new TypeError('Mundo Trío needs a stable integer seed.');
  return init(seed);
}
const from = (state, next, event=null) => ({state:next, event});
const pass = state => from(state,state);
const parse = raw => typeof raw==='number' && Number.isSafeInteger(raw)
  ? raw
  : typeof raw==='string' && /^\d+$/.test(raw.trim()) ? Number(raw) : NaN;
const isIndex = (v,limit) => Number.isInteger(v)&&v>=0&&v<=limit;

export function readTrioState(raw) {
  try {
    const s = typeof raw==='string' ? JSON.parse(raw) : raw;
    if (!s || s.version!==VERSION || !Number.isSafeInteger(s.seed)
      || !MAINS.includes(s.phase) || !getTrioRound(s.factor)
      || !Array.isArray(s.counts) || s.counts.length!==3
      || !Array.from(s.counts).every(n=>isIndex(n,s.factor))
      || !(s.feedback===null || s.feedback==='retry')
      || !isIndex(s.finalIndex,10)) return null;
    const plan=trioRoundPlan(s.factor,s.seed);
    if (!isIndex(s.reviewIndex,plan.review.length)
      || (s.phase!=='arrange'&&!trioGroupingCorrect(s.factor,s.counts))
      || (s.phase==='compare'&&!plan.inverse)
      || (s.phase==='series'&&!plan.series)
      || (['arrange','explain','compare','question'].includes(s.phase)&&s.reviewIndex!==0)
      || (s.phase==='review'&&s.reviewIndex>=plan.review.length)
      || (['series','final-intro','stable','complete'].includes(s.phase)&&s.reviewIndex!==plan.review.length)
      || (['final-intro','stable','complete'].includes(s.phase)&&s.factor!==10)
      || (s.phase==='complete' ? s.finalIndex!==10 : s.phase==='stable' ? s.finalIndex>=10 : s.finalIndex!==0)) return null;
    return {version:VERSION,seed:s.seed,factor:s.factor,phase:s.phase,counts:[...s.counts],
      reviewIndex:s.reviewIndex,finalIndex:s.finalIndex,feedback:s.feedback};
  } catch { return null; }
}

export function trioCurrentQuestion(state) {
  const plan=trioRoundPlan(state.factor,state.seed);
  if (!plan) return null;
  if (state.phase==='question') return {id:'question:'+state.factor,fact:plan.fact};
  if (state.phase==='review'&&plan.review[state.reviewIndex]) {
    return {id:'review:'+state.factor+':'+state.reviewIndex,fact:plan.review[state.reviewIndex]};
  }
  if (state.phase==='stable'&&plan.final?.[state.finalIndex]) {
    return {id:'stable:'+state.finalIndex,fact:plan.final[state.finalIndex]};
  }
  return null;
}

export function trioStable(state) {
  return {
    corrals:Array.from({length:10},(_,index)=>index<state.finalIndex?3:0),
    horses:state.finalIndex*3,
    complete:state.phase==='complete',
  };
}

export function advanceTrio(state,action) {
  const plan=trioRoundPlan(state.factor,state.seed);
  if (!plan || !action) return pass(state);
  const { phase }=state;
  const change=(patch,event=null)=>from(state,{...state,feedback:null,...patch},event);
  if (['place','remove'].includes(action.type) && phase==='arrange' && isIndex(action.group,2)) {
    const delta=action.type==='place'?1:-1;
    const count=state.counts[action.group]+delta;
    if (!isIndex(count,state.factor)) return pass(state);
    const counts=state.counts.map((v,i)=>i===action.group?count:v);
    return change({counts});
  }
  if (action.type==='continue' && action.phase===phase) {
    if (phase==='arrange') return trioGroupingCorrect(state.factor,state.counts)
      ? change({phase:'explain'}, plan.effect==='chick'?null:plan.effect)
      : change({feedback:'retry'});
    if (phase==='explain') return change({phase:plan.inverse?'compare':'question'});
    if (phase==='compare') return change({phase:'question'});
    if (phase==='final-intro') return change({phase:'stable'});
    return pass(state);
  }
  if (action.type==='series-answer' && phase==='series' && action.factor===state.factor) {
    return parse(action.value)===plan.series.answer
      ? from(state,init(state.seed,state.factor+1),'next-round') : change({feedback:'retry'});
  }
  if (action.type!=='answer') return pass(state);
  const question=trioCurrentQuestion(state);
  if (!question || question.id!==action.id) return pass(state);
  if (parse(action.value)!==question.fact.answer) return change({feedback:'retry'});
  if (phase==='question') return change({phase:'review'},plan.effect==='chick'?'chick':'correct');
  if (phase==='review') {
    const reviewIndex=state.reviewIndex+1;
    if (reviewIndex<plan.review.length) return change({reviewIndex},'correct');
    if (plan.series) return change({reviewIndex,phase:'series'},'correct');
    if (plan.final) return change({reviewIndex,phase:'final-intro'},'correct');
    return from(state,init(state.seed,state.factor+1),'next-round');
  }
  const finalIndex=state.finalIndex+1;
  return change({finalIndex,phase:finalIndex===trioFinalFacts(state.seed).length?'complete':'stable'},
    finalIndex===10?'medal':'horse-trio');
}
