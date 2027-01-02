import {learningMoment,resolveLearningEvent,renderLearningOptions,renderLearningFeedback,renderLearningPrompt,renderLearningContinue,renderLearningExit,waitForLearningMedia,runLearningCount} from './learning-moment.js';
import {makeSpokenText} from './spoken-text.js';
import {bindTouchDrop} from './drag-interaction.js';
import {trioLayouts,trioCountingSteps,trioRoundPlan} from './mundo-trio-plan.js';
import {trioNarration,trioSuccessOrdinal,trioSuccessCue} from './mundo-trio-audio.js';
import {showWorldCelebration,clearWorldCelebration} from './mundo-manzana-celebraciones.js';
import {createTrioState,readTrioState,trioCurrentQuestion,trioStable,advanceTrio} from './mundo-trio-state.js';
import {drawTrioVessel,drawTrioPiece} from './mundo-trio-art.js';
import { sharedAction, sharedWorld } from './angular-shared-controls.js';

sharedWorld('trio');

const KEY='multiplo:mundo-trio:v1';
const sceneSounds=Object.freeze({chick:'trio_pollito',buzz:'trio_abejas',drumroll:'trio_redoble',stampede:'trio_estampida','horse-trio':'trio_caballos_corral',medal:'trio_caballos_corral'});
const lang=locale=>String(locale).toLowerCase().split('-')[0];
const copy={
 es:{world:'Mundo Trío',next:'Continuar',exit:'Volver después',map:'Volver al mapa',add:'Añadir una pieza',remove:'Quitar una pieza',group:'Grupo',count:'Vamos a contar.',equal:'Mismos objetos, otro reparto.',ask:'¿Cuánto es',series:'Mira el patrón. ¿Qué número falta?',delete:'Borrar',missing:'Número que falta',retry:'Inténtalo de nuevo.',correct:'¡Muy bien!',done:'¡Terminaste Mundo Trío!',horses:'Caballos en el establo',pen:'Corral',chick:'¡Nació un pollito!'},
 en:{world:'Trio World',next:'Continue',exit:'Come back later',map:'Back to the map',add:'Add one piece',remove:'Remove one piece',group:'Group',count:"Let's count.",equal:'The same objects, grouped another way.',ask:'What is',series:'Look at the pattern. What number is missing?',delete:'Delete',missing:'Missing number',retry:'Try again.',correct:'Well done!',done:'You finished Trio World!',horses:'Horses in the stable',pen:'Pen',chick:'A chick hatched!'},
 pt:{world:'Mundo dos Trios',next:'Continuar',exit:'Voltar depois',map:'Voltar ao mapa',add:'Adicionar uma peça',remove:'Retirar uma peça',group:'Grupo',count:'Vamos contar.',equal:'Os mesmos objetos, agrupados de outro jeito.',ask:'Quanto é',series:'Veja o padrão. Qual número está faltando?',delete:'Apagar',missing:'Número que falta',retry:'Tente de novo.',correct:'Muito bem!',done:'Você terminou o Mundo dos Trios!',horses:'Cavalos no estábulo',pen:'Cercado',chick:'Nasceu um pintinho!'},
};
const localized=locale=>copy[lang(locale)]??copy.es;
export const trioWorldTitle=locale=>localized(locale).world;
const questionAudio=({a,b})=>'pregunta_'+String(a).padStart(2,'0')+'x'+String(b).padStart(2,'0');
const countAudio=n=>'numero_'+String(n).padStart(3,'0');
const el=(tag,cls,text)=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
};
const seed=()=>globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]??Date.now();

export function createTrioWorld({mount,storage,getLocale,speak=()=>null,cancel=()=>{},onExit=()=>{},onGesture=()=>{},narrationPlaying=()=>false,effect=()=>{},sceneEffect=()=>null,hasAudio=()=>false,prepareAudio=()=>null}){
  let state=createTrioState(seed()), visible=false, generation=0, currentBeat=0, countDone=false, counting=false;
  let clearDrag=null, digits='', cue=null, suppressTouchClick=false, acceptedAnswer=null, scenePlayer=null;
  const recordedTimer=new Set();
  const t=()=>localized(getLocale());
  const read=()=>{try{return readTrioState(storage.getItem(KEY));}catch{return null;}};
  function save(){
    try{
      storage.setItem(KEY,JSON.stringify(state));
      if(state.phase==='complete')storage.setItem(KEY+':completed','1');
    }catch{/* local play remains available */}
  }
  function completed(){try{return storage.getItem(KEY+':completed')==='1'||read()?.phase==='complete';}catch{return false;}}
  function later(fn,ms){
    const handle=setTimeout(()=>{recordedTimer.delete(handle);fn();},ms);
    recordedTimer.add(handle);return handle;
  }
  function clear(handle){clearTimeout(handle);recordedTimer.delete(handle);}
  function resetPhase(){
    clearWorldCelebration();
    generation++;scenePlayer?.pause?.();scenePlayer=null;for(const timer of recordedTimer)clearTimeout(timer);recordedTimer.clear();
    currentBeat=0;countDone=false;counting=false;digits='';cue=null;
  }
  function activate({replay=false}={}){
    acceptedAnswer=null;state=read()??createTrioState(seed());
    if(replay&&state.phase==='complete'){state=createTrioState(seed());save();}
    visible=true;resetPhase();render();
    const turn=generation;
    const ready=()=>{
      if(!visible||generation!==turn)return;
      render();announce();
    };
    const pending=prepareAudio();
    if(pending?.then)pending.then(ready,ready);else ready();
  }
  function hide(){
    if(!visible)return;
    visible=false;resetPhase();clearDrag?.();clearDrag=null;cancel();
  }
  mount.addEventListener('pointerdown',()=>{suppressTouchClick=false;},true);
  mount.addEventListener('click',event=>{
    if(!suppressTouchClick||event.detail<1)return;
    event.preventDefault();event.stopImmediatePropagation();suppressTouchClick=false;
  },true);
  function addButton(label,handler,{cls='btn btn-secondary',aria,data={},disabled=false}={}){
    const b=sharedAction(label,()=>{if(!visible||!b.isConnected)return;onGesture();handler();},{className:cls,ariaLabel:aria, data, disabled});
    return b;
  }
  function focus(sel){mount.querySelector(sel)?.focus({preventScroll:true});}
  function wording(){
    const l=t(), q=trioCurrentQuestion(state);
    if(q)return acceptedAnswer ? trioSuccessCue(trioSuccessOrdinal(state),getLocale()) : {text:l.ask+' '+q.fact.expression+'?',id:questionAudio(q.fact)};
    const locale=getLocale();
    const cue=trioNarration(state.phase,state.factor,locale);
    if(cue&&hasAudio(cue.id,locale,cue.text))return cue;
    if(state.phase==='explain')return {text:cue.text,voiceText:l.count,id:'evento_instruccion_contar'};
    if(state.phase==='series')return {text:l.series,id:'adv_series_gap_instruction'};
    return cue ? {text:cue.text,id:null} : {text:l.world,id:null};
  }
  function speakClip(text,id,{before,done,timeout=id?.startsWith('mt_')?9000:3600}={}){
    if(!id||!visible){done?.();return;}
    const turn=generation;
    waitForLearningMedia((onComplete,follow)=>speak(text,{audioId:id,
      onMedia:media=>media?.addEventListener('playing',()=>{
        if(visible&&turn===generation){follow(media);before?.();}
      },{once:true}),onComplete}),{isCurrent:()=>visible&&turn===generation,settle:done??(()=>{}),timeout});
  }
  function announce({first=true}={}){
    const {text,voiceText=text,id}=wording();
    if(state.phase==='explain'&&first){
      if(counting||countDone)return;counting=true;speakClip(voiceText,id,{done:countNext});return;
    }
    if(id)speakClip(voiceText,id);
  }
  function countNext(){
    if(!visible||state.phase!=='explain')return;
    const turn=generation;
    runLearningCount({
      steps:trioCountingSteps(state.factor),getIndex:()=>currentBeat,
      isCurrent:()=>visible&&turn===generation&&state.phase==='explain',
      play:(step,show,onComplete)=>speak(String(step.total),{
        audioId:countAudio(step.total),
        onMedia:media=>media?.addEventListener('playing',show,{once:true}),onComplete,
      }),
      highlight:()=>{currentBeat++;render();},
      done:()=>{countDone=true;counting=false;render();},
    });
  }
  function sceneThen(event,next){
    const sound=sceneSounds[event];
    if(!sound){next();return;}
    cancel();
    const player=sceneEffect(sound);
    if(!player){next();return;}
    scenePlayer=player;
    const turn=generation;
    waitForLearningMedia(finish=>{
      player.addEventListener('ended',finish,{once:true});
      player.addEventListener('error',finish,{once:true});
      return player;
    },{isCurrent:()=>visible&&turn===generation&&scenePlayer===player,timeout:4500,settle:()=>{
      if(!player.paused)player.pause();
      scenePlayer=null;next();
    }});
  }
  function transition(action,keepFocus){
    const before=state;
    const result=advanceTrio(state,action);
    if(result.state===before)return;
    const alreadyCelebrated=Boolean(acceptedAnswer);acceptedAnswer=null;
    const changed=result.state.phase!==before.phase||result.state.factor!==before.factor;
    if(changed||result.state.reviewIndex!==before.reviewIndex||result.state.finalIndex!==before.finalIndex)resetPhase();
    else if(result.state.feedback==='retry')digits='';
    state=result.state;save();
    const event=result.event;

    render();
    if(changed)focus('[data-trio-prompt]');else if(keepFocus)focus(keepFocus);
    if(state.feedback==='retry'){
      effect('intento');
      if(state.phase==='explain')announce();
      else speakClip(t().retry,'adv_retry_01');
    }else if(alreadyCelebrated){announce();}
    else sceneThen(event,()=>announce());
  }
  function place(group,remove=false,holdFocus=false){
    transition({type:remove?'remove':'place',group},holdFocus?'[data-trio-group="'+group+'"]':undefined);
  }
  const continueWith=phase=>renderLearningContinue({
    label:t().next,data:{trioNext:phase},
    moment:phase==='arrange'?learningMoment('build'):learningMoment('explain','pending',phase!=='explain'||countDone),
    onContinue:()=>{onGesture();transition({type:'continue',phase});},
  });
  function piecesFor(cells,{count=cells.length,light=new Set(),all=false,factor=state.factor}={}){
    const n=el('span','trio-pieces');
    n.setAttribute('aria-hidden','true');
    for(let i=0;i<cells.length;i++){
      const c=cells[i], filled=i<count;
      const p=el('span','trio-slot'+(filled?' is-filled':'')+(light.has(c.id)||all?' is-lit':''));
      p.dataset.trioPiece=String(c.id);
      if(filled)p.append(drawTrioPiece(c.item,Math.floor(c.id/factor)));
      n.append(p);
    }
    return n;
  }
  function groups(root,layout,orientation,{build=false,light=new Set(),all=false,factor=state.factor}={}){
    const grid=el('div','trio-groups');
    grid.dataset.trioLayout=orientation;
    const cells=trioLayouts(factor)[orientation];
    for(let i=0;i<cells.length;i++){
      const group=el('div','trio-group');
      const count=build?state.counts[i]:cells[i].length;
      const label=t().group+' '+(i+1)+' · '+count;
      const tile=build?addButton('',()=>place(i,false,true),{
        cls:'trio-target',aria:t().add+' · '+label,data:{trioGroup:String(i)},
      }):el('div','trio-target trio-still');
      if(!build){tile.setAttribute('role','group');tile.setAttribute('aria-label',label);}
      tile.append(drawTrioVessel(layout.container),piecesFor(cells[i],{count,light,all,factor}));
      group.append(tile);
      if(build){
        if(count>0)group.append(addButton('−',()=>place(i,true,true),{
          cls:'trio-remove',aria:t().remove+' · '+label,data:{trioRemove:String(i)},
        }));
        tile.addEventListener('dragover',e=>e.preventDefault());
        tile.addEventListener('drop',e=>{
          e.preventDefault();
          if(e.dataTransfer?.getData('application/x-multiplo-piece')==='trio')place(i);
        });
      }
      grid.append(group);
    }
    root.append(grid);
  }
  function arrange(root,p){
    groups(root,p.direct,'direct',{build:true});
    const source=addButton('',()=>{
      const first=state.counts.findIndex(n=>n<p.factor);
      if(first>=0)focus('[data-trio-group="'+first+'"]');
    },{cls:'trio-source',aria:t().add,data:{trioSource:'true'}});
    source.draggable=true;source.append(drawTrioPiece(p.item));
    source.addEventListener('dragstart',e=>e.dataTransfer?.setData('application/x-multiplo-piece','trio'));
    root.append(source,continueWith('arrange'));
    clearDrag=bindTouchDrop(source,{root,targetSelector:'[data-trio-group]',onDrop:target=>{
      suppressTouchClick=true;place(Number(target.dataset.trioGroup));
    }});
  }
  function shownCount(root,p){
    const steps=trioCountingSteps(p.factor);
    const last=steps[currentBeat-1];
    groups(root,p.direct,'direct',{light:new Set(last?.cells.map(c=>c.id)??[]),all:countDone});
    if(last)root.append(el('p','trio-equation',countDone?p.fact.expression+' = '+p.fact.answer:String(last.total)));
    if(countDone)root.append(continueWith('explain'));
  }
  function comparison(root,p){
    const sc=el('div','trio-comparison');
    for(const orientation of ['direct','inverse']){
      const n=el('div','trio-compare-block'), layout=p[orientation];
      n.append(el('p','trio-equation',layout.groups+' × '+layout.perGroup+' = '+p.fact.answer));
      groups(n,layout,orientation);sc.append(n);
    }
    root.append(sc,continueWith('compare'));
  }
  function stable(root){
    const preview=acceptedAnswer?.result.state??state;
    const stable=trioStable(preview);
    const count=el('p','trio-horse-progress',t().horses+': '+stable.horses+' / 30');
    count.setAttribute('role','status');
    const grid=el('div','trio-stable');
    stable.corrals.forEach((qty,i)=>{
      const pen=el('span','trio-corral'+(cue==='horse-trio'&&qty&&i===preview.finalIndex-1?' trio-arriving':''));
      pen.setAttribute('role','img');pen.setAttribute('aria-label',t().pen+' '+(i+1)+': '+qty);
      pen.dataset.trioCorral=String(i);pen.dataset.horses=String(qty);
      for(let j=0;j<qty;j++)pen.append(drawTrioPiece('horse',i));
      grid.append(pen);
    });
    root.append(count,grid);
  }
  function question(root,q){
    if(cue==='chick'){
      const hatch=el('span','trio-chick');
      hatch.setAttribute('role','status');
      hatch.append(drawTrioPiece('chick'),el('span','',t().chick));
      root.append(hatch);
    }
    if(state.phase==='stable')stable(root);
    const moment=learningMoment('answer',acceptedAnswer?'correct':state.feedback);
    if(state.phase!=='stable'){
      const factor=q.fact.answer/3;
      const orientation=q.fact.a===3?'direct':'inverse';
      const layout=trioLayouts(factor)?.[orientation];
      if(layout?.length)groups(root,trioRoundPlan(factor,state.seed)[orientation],orientation,{factor});

    }
    const expression=el('p','trio-equation',q.fact.expression+(acceptedAnswer?' = '+q.fact.answer:''));
    root.append(expression);
    const a=q.fact.answer, values=[a,a-1,a+1,a+3];
    const rotate=(state.seed+q.id.length+state.reviewIndex+state.finalIndex)%values.length;
    if(moment.canChoose)root.append(renderLearningOptions({
      values:[...values.slice(rotate),...values.slice(0,rotate)],moment,label:t().ask,dataKey:'trioAnswer',
      onChoose(value){
        onGesture();
        const action={type:'answer',id:q.id,value},result=advanceTrio(state,action);
        const answer=resolveLearningEvent(learningMoment('answer',acceptedAnswer?'correct':state.feedback),
          {type:'choose-answer',value},()=>Boolean(result.event));
        if(!answer)return;
        if(answer.status==='retry'){transition(action,'[data-trio-prompt]');return;}
        acceptedAnswer={action,result,ordinal:trioSuccessOrdinal(state),ready:!sceneSounds[result.event]};
        if(result.event==='chick')cue='chick';
        if(result.event==='horse-trio'||result.event==='medal')cue='horse-trio';
        render();
        showWorldCelebration(trioSuccessCue(acceptedAnswer.ordinal,getLocale()).show);
        sceneThen(result.event,()=>{
          if(!acceptedAnswer)return;
          acceptedAnswer.ready=true;render();focus('[data-trio-answer-next]');
          effect('acierto');
          if(result.event==='medal')effect('celebracion');
          const success=trioSuccessCue(acceptedAnswer.ordinal,getLocale());
          speakClip(success.text,success.id);
        });
      },
    }));
    root.append(renderLearningFeedback(moment,{retry:t().retry,correct:acceptedAnswer ? trioSuccessCue(acceptedAnswer.ordinal,getLocale()).text : t().correct}));
    if(moment.canContinue&&acceptedAnswer?.ready)root.append(renderLearningContinue({label:t().next,moment,data:{trioAnswerNext:'true'},
      onContinue:()=>{if(!acceptedAnswer)return;onGesture();transition(acceptedAnswer.action);}}));
  }
  function series(root,p){
    const list=el('div','trio-series');
    for(const v of p.series.values){
      const hole=v===null;
      const term=el('span',hole?'trio-gap':'',hole?(digits||'□'):String(v));
      if(hole)term.setAttribute('aria-label',t().missing+(digits?' '+digits:''));
      list.append(term);
    }
    const keys=el('div','trio-keypad');
    for(const key of ['1','2','3','4','5','6','7','8','9','0','⌫']){
      keys.append(addButton(key,()=>{
        digits=key==='⌫'?digits.slice(0,-1):(digits+key).slice(0,3);
        if(state.feedback)state={...state,feedback:null};
        render();focus('[data-trio-key="'+key+'"]');
      },{aria:key==='⌫'?t().delete:key,data:{trioKey:key}}));
    }
    const submit=addButton(t().next,()=>transition({type:'series-answer',factor:state.factor,value:digits}),
      {disabled:!digits,cls:'btn btn-primary btn-large',data:{trioNext:'series'}});
    root.append(list,keys,submit);
  }
  function render(){
    clearDrag?.();clearDrag=null;
    const p=trioRoundPlan(state.factor,state.seed);
    const root=el('div','trio-activity');
    root.dataset.trioRound=String(state.factor);
    root.dataset.trioPhase=state.phase;
    root.dataset.trioScene=p.scene;
    const {text,id}=wording(), q=trioCurrentQuestion(state);
    const prompt=renderLearningPrompt(learningMoment(q?'answer':'explain',acceptedAnswer||state.phase==='complete'?'correct':state.feedback),text,{className:'trio-instruction'});
    const line=prompt.querySelector('.trio-instruction');line.dataset.trioPrompt='true';
    root.append(prompt);
    if(id)makeSpokenText(root,'.trio-instruction',getLocale(),()=>{
      onGesture(); if(!scenePlayer&&!counting&&!narrationPlaying())announce({first:false});
    });
    if(state.phase==='arrange')arrange(root,p);
    if(state.phase==='explain')shownCount(root,p);
    if(state.phase==='compare')comparison(root,p);
    if(q)question(root,q);
    if(state.phase==='series')series(root,p);
    if(state.phase==='final-intro'){stable(root);root.append(continueWith('final-intro'));}
    if(state.phase==='complete'){stable(root);root.append(addButton(t().map,()=>{hide();onExit();},{cls:'btn btn-primary btn-large',data:{trioMap:'true'}}));}
    if(state.feedback==='retry'&&!q){
      const notice=el('p','trio-feedback',t().retry);notice.setAttribute('role','status');root.append(notice);
    }
    if(state.phase!=='complete')root.append(renderLearningExit({label:t().exit,onExit:()=>{onGesture();hide();onExit();},data:{trioExit:'true'}}));
    mount.replaceChildren(root);
    mount.closest('section')?.querySelector('h2')?.replaceChildren(t().world);
  }
  function refreshLocale(){if(visible){cancel();resetPhase();render();announce();}}
  return {activate,hide,completed,refreshLocale};
}
