import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {trioSuccessOrdinal,trioSuccessCue} from '../js/mundo-trio-audio.js';
import {createTrioState,advanceTrio,trioCurrentQuestion} from '../js/mundo-trio-state.js';
import {trioRoundPlan} from '../js/mundo-trio-plan.js';

test('Trío alterna tomas reales autorizadas con texto exacto y cinco decoraciones',()=>{
 for(const [locale,textKey] of [['es-419','texto_es_original'],['en-US','en_US'],['pt-BR','pt_BR']]){
  const editorial='assets/audio/editorial';
  const apple='assets/audio/mundo-manzana';
  const manifests=[editorial,...(locale==='es-419'?[apple]:[])].map(root=>{
   const name=root===apple?'manifest.json':locale+'/manifest.json';
   return JSON.parse(readFileSync(root+'/'+name)).entries.map(entry=>({root,...entry}));
  }).flat();
  let previous;const variants=new Set(),shows=new Set();
  for(let n=0;n<30;n++){
   const cue=trioSuccessCue(n,locale);
   const entry=manifests.find(x=>x.audio_id===cue.id&&x.locale===locale);
   assert.ok(entry);assert.equal(cue.text,entry[textKey]);assert.ok(existsSync(entry.root+'/'+entry.filename));
   assert.notEqual(cue.id,previous?.id);assert.notEqual(cue.show,previous?.show);
   assert.deepEqual(trioSuccessCue(n,locale),cue);
   variants.add(cue.id);shows.add(cue.show);previous=cue;
  }
  assert.equal(variants.size,locale==='es-419'?3:6);
  assert.equal(shows.size,5);
 }
});
test('ordinal de preguntas consecutivo en diez rondas y final, incluso tras errores y restauración',()=>{
 let state=createTrioState(123),ordinal=0;
 const move=action=>{state=advanceTrio(state,action).state;};
 for(let n=1;n<=10;n++){
  for(let g=0;g<3;g++)for(let j=0;j<n;j++)move({type:'place',group:g});
  move({type:'continue',phase:'arrange'});move({type:'continue',phase:'explain'});
  if(state.phase==='compare')move({type:'continue',phase:'compare'});
  while(trioCurrentQuestion(state)&&state.phase!=='stable'){
   const q=trioCurrentQuestion(state);
   assert.equal(trioSuccessOrdinal(state),ordinal);
   move({type:'answer',id:q.id,value:q.fact.answer+1});
   assert.equal(trioSuccessOrdinal(state),ordinal);
   assert.equal(trioSuccessOrdinal(JSON.parse(JSON.stringify(state))),ordinal++);
   move({type:'answer',id:q.id,value:q.fact.answer});
  }
  if(state.phase==='series')move({type:'series-answer',factor:n,value:trioRoundPlan(n,123).series.answer});
 }
 move({type:'continue',phase:'final-intro'});
 while(trioCurrentQuestion(state)){
  assert.equal(trioSuccessOrdinal(state),ordinal++);
  const q=trioCurrentQuestion(state);move({type:'answer',id:q.id,value:q.fact.answer});
 }
 assert.equal(state.phase,'complete');assert.ok(ordinal>40);
});
