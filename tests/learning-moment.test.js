import test from 'node:test';
import assert from 'node:assert/strict';
import {learningMoment,resolveLearningEvent,waitForLearningMedia} from '../js/learning-moment.js';

test('a world contributes only its evaluation; shared contract owns wrong, correct, and Continue',()=>{
  const evaluate = n => n === 8;
  const waiting = learningMoment('answer');
  assert.equal(resolveLearningEvent(waiting,{type:'continue'}),null);
  const wrong=resolveLearningEvent(waiting,{type:'choose-answer',value:10},evaluate);
  assert.equal(wrong.status,'retry');
  const retry=learningMoment('answer',wrong.status);
  assert.equal(retry.canChoose,true);
  assert.equal(retry.canContinue,false);
  const right=resolveLearningEvent(retry,{type:'choose-answer',value:8},evaluate);
  assert.equal(right.status,'correct');
  const solved=learningMoment('answer',right.status);
  assert.equal(resolveLearningEvent(solved,{type:'choose-answer',value:8},evaluate),null);
  assert.deepEqual(resolveLearningEvent(solved,{type:'continue'}),{type:'advance'});
});
test('arrangement validation is distinct from answer and the visual count gates Continue',()=>{
  assert.deepEqual(resolveLearningEvent(learningMoment('build'),{type:'continue'}),{type:'check-arrangement'});
  assert.equal(resolveLearningEvent(learningMoment('explain','pending',false),{type:'continue'}),null);
  assert.deepEqual(resolveLearningEvent(learningMoment('explain','pending',true),{type:'continue'}),{type:'advance'});
});
test('unavailable narration settles once; a stale activity cannot advance',async()=>{
  let fills=0;
  const opts={isCurrent:()=>true,settle:()=>fills++,timeout:15};
  await new Promise(resolve=>waitForLearningMedia(()=>Promise.reject(Error('unavailable')),{
    ...opts,settle:()=>{opts.settle();resolve();}
  }));
  waitForLearningMedia(done=>{done();done();return null;},opts);
  waitForLearningMedia(()=>null,{...opts,isCurrent:()=>false});
  assert.equal(fills,2);
});
