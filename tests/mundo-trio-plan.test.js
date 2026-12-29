import assert from 'node:assert/strict';
import {test} from 'node:test';
import {TRIO_ROUNDS,trioRoundPlan,trioRoundPrompt,trioFinalPrompt,trioLayouts,trioCountingSteps,trioFinalFacts} from '../js/mundo-trio-plan.js';
import {createTrioState,readTrioState,trioCurrentQuestion,trioStable,advanceTrio} from '../js/mundo-trio-state.js';

test('the ten direct layouts and optional comparisons use the same objects',()=>{
  assert.equal(TRIO_ROUNDS.length,10);
  assert.equal(new Set(TRIO_ROUNDS.map(x=>x.scene)).size,10);
  for (const {factor,item,scene,fact} of TRIO_ROUNDS) {
    const {direct,inverse}=trioLayouts(factor);
    assert.deepEqual(direct.map(row=>row.length),[factor,factor,factor]);
    assert.equal(fact.answer,3*factor);
    const ids=direct.flat().map(x=>x.id);
    assert.equal(new Set(ids).size,3*factor);
    assert.ok(direct.flat().every(x=>x.item===item));
    if (factor===1||factor===3) assert.equal(inverse,null);
    else {
      assert.equal(inverse.length,factor);
      assert.ok(inverse.every(row=>row.length===3));
      assert.deepEqual(inverse.flat().map(x=>x.id).sort((a,b)=>a-b),ids);
      assert.ok(inverse.flat().every(x=>x.item===item));
    }
    if (factor!==1) assert.notEqual(scene,'island');
    for (const locale of ['es-419','en-US','pt-BR']) assert.ok(trioRoundPrompt(factor,locale));
    assert.equal(new Set(['es-419','en-US','pt-BR'].map(l=>trioRoundPrompt(factor,l))).size,3);
  }
  assert.match(trioFinalPrompt('es-419'),/lleva los caballos al establo/);
});

test('3×1 counts pieces; other rounds count the same trios in both orientations',()=>{
  assert.deepEqual(trioCountingSteps(1).map(x=>x.total),[1,2,3]);
  for(let factor=2;factor<=10;factor++) {
    const steps=trioCountingSteps(factor);
    assert.deepEqual(steps.map(x=>x.total),Array.from({length:factor},(_,i)=>3*(i+1)));
    assert.ok(steps.every(x=>x.cells.length===3));
    assert.equal(new Set(steps.flatMap(x=>x.cells.map(y=>y.id))).size,3*factor);
    if(factor!==3) assert.deepEqual(steps.map(x=>x.cells.map(y=>y.id)),
      trioCountingSteps(factor,'inverse').map(x=>x.cells.map(y=>y.id)));
  }
});

test('starting series and later gaps; no future fact in reviews and no series after the final',()=>{
  const plans=TRIO_ROUNDS.map(({factor})=>trioRoundPlan(factor,95));
  assert.equal(plans[0].series,null);
  assert.equal(plans[1].series,null);
  assert.equal(plans[9].series,null);
  assert.equal(plans[2].series.step,3);
  assert.equal(new Set(plans.slice(2,9).map(p=>p.series.step)).size,7);
  for(const p of plans) {
    assert.ok(p.review.every(q=>[q.a,q.b].includes(3)&&Math.max(q.a===3?q.b:q.a)<=p.factor));
    if(p.series) {
      const {values,hole,step,answer}=p.series;
      assert.equal(values.filter(v=>v===null).length,1);
      const filled=values.map((x,i)=>i===hole?answer:x);
      assert.ok(filled.every((v,i)=>i===0||v-filled[i-1]===step));
    }
  }
  assert.deepEqual(trioFinalFacts(95),trioFinalFacts(95));
  assert.notDeepEqual(trioFinalFacts(95),trioFinalFacts(96));
  assert.deepEqual(trioFinalFacts(95).map(q=>q.b).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10]);
});

test('play all rounds, correct mistakes, crack one egg only once, and restore every final corral',()=>{
  let state=createTrioState(2026);
  let chicks=0;
  const step=action=>{
    const r=advanceTrio(state,action);
    state=r.state;
    if(r.event==='chick') chicks++;
    assert.deepEqual(readTrioState(JSON.stringify(state)),state);
    return r.event;
  };
  const next=()=>step({type:'continue',phase:state.phase});
  const answer=(isRight=true)=>{
    const q=trioCurrentQuestion(state);
    return step({type:'answer',id:q.id,value:q.fact.answer+(isRight?0:1)});
  };
  for(let factor=1;factor<=10;factor++){
    assert.equal(state.factor,factor);
    assert.equal(state.phase,'arrange');
    next(); assert.equal(state.feedback,'retry');
    if(factor===2) {
      step({type:'place',group:0}); step({type:'place',group:1});step({type:'remove',group:0});
      assert.deepEqual(state.counts,[0,1,0]);step({type:'remove',group:1});
    }
    for(let group=0;group<3;group++)for(let i=0;i<factor;i++)step({type:'place',group});
    next();assert.equal(state.phase,'explain');next();
    if(factor!==1&&factor!==3){assert.equal(state.phase,'compare');next();}
    assert.equal(state.phase,'question');
    answer(false);assert.equal(state.phase,'question');
    const q=trioCurrentQuestion(state);
    assert.equal(chicks,factor<=3?0:1);
    answer();
    step({type:'answer',id:q.id,value:q.fact.answer}); // stale tap
    while(state.phase==='review')answer();
    if(state.phase==='series') {
      const {answer:series}=trioRoundPlan(factor,state.seed).series;
      step({type:'series-answer',factor,value:series+1});assert.equal(state.feedback,'retry');
      step({type:'series-answer',factor,value:String(series)});
    }
  }
  assert.equal(chicks,1);
  assert.equal(state.phase,'final-intro');next();
  for(let i=0;i<10;i++){
    assert.equal(trioStable(state).horses,i*3);
    const q=trioCurrentQuestion(state);
    assert.equal(answer(false),null);
    assert.equal(trioStable(state).horses,i*3);
    assert.equal(answer(),i===9?'medal':'horse-trio');
    assert.equal(step({type:'answer',id:q.id,value:q.fact.answer}),null);
    state=readTrioState(JSON.stringify(state)); // reload
    assert.equal(trioStable(state).corrals.filter(v=>v===3).length,i+1);
  }
  assert.deepEqual(trioStable(state),{corrals:Array(10).fill(3),horses:30,complete:true});
  assert.equal(readTrioState({...state,finalIndex:9}),null);
  assert.equal(readTrioState({...state,counts:[10,9,10]}),null);
});
