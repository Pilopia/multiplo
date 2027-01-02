import {learningMoment, resolveLearningEvent, renderLearningOptions, renderLearningFeedback, renderLearningPrompt, waitForLearningMedia, renderLearningContinue, renderLearningExit, runLearningCount} from './learning-moment.js';
import { createAdventurePrompt } from './adventure-prompt-view.js';
import { getWheelsRound, wheelsRoundText, wheelsRoundPlan, wheelsCountingSteps,
  isWheelsGroupingCorrect, wheelsFinalFacts, answerWheelsFinal } from './mundo-ruedas-plan.js';
import { drawWheelsScene, drawWheelsItem } from './mundo-ruedas-art.js';
import { makeSpokenText } from './spoken-text.js';
import { bindTouchDrop } from './drag-interaction.js';
import { wheelsEquality, wheelsGroupingExplanation } from './mundo-ruedas-explanation.js';
import { sharedAction, sharedWorld } from './angular-shared-controls.js';

sharedWorld('ruedas');

const KEY='multiplo:mundo-ruedas:v1';
const COMPLETED_KEY=KEY+':completed';
const COPY={
 es:['Mundo Ruedas','Volver después','Continuar','Añadir','Quitar','Cuenta','Inténtalo de nuevo.','¡Muy bien!','¿Cuánto es','Mira el patrón. ¿Qué número falta?','Final del nivel: último reto','Arma el dinosaurio. Cada acierto coloca un par de huesos.','¡Terminaste Mundo Ruedas!','Volver al mapa','Grupo','Ronda','Huesos','Borrar','Comprueba que queden los necesarios en cada grupo.','Miremos el otro reparto.','Repaso rápido','Número que falta'],
 en:['Wheel World','Come back later','Continue','Add','Remove','Count','Try again.','Well done!','What is','Look at the pattern. What number is missing?','End of the level: last challenge','Build the dinosaur. Each correct answer adds a pair of bones.','You finished Wheel World!','Back to the map','Group','Round','Bones','Delete','Check how many are in each group.','Let’s look at another way to group them.','Quick review','Missing number'],
 pt:['Mundo das Rodas','Voltar depois','Continuar','Adicionar','Retirar','Conte','Tente de novo.','Muito bem!','Quanto é','Veja o padrão. Qual número está faltando?','Fim do nível: último desafio','Monte o dinossauro. Cada acerto encaixa um par de ossos.','Você terminou o Mundo das Rodas!','Voltar ao mapa','Grupo','Rodada','Ossos','Apagar','Confira quantos itens há em cada grupo.','Vamos ver outra forma de agrupar.','Revisão rápida','Número que falta']
};
const phases=new Set(['build','count','compare','review','series','finalIntro','final','done']);
const lang=(locale)=>locale.toLowerCase().split('-')[0];
const audioQuestion=({a,b})=>'pregunta_'+String(a).padStart(2,'0')+'x'+String(b).padStart(2,'0');
const audioCount=n=>'numero_'+String(n).padStart(3,'0');
function el(tag, className, value){
 const l=document.createElement(tag); if(className) l.className=className;
 if(value!==undefined) l.textContent=String(value);return l;
}
function randomSeed(){
 if(globalThis.crypto?.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0];
 return Date.now();
}
function initial(){return {version:1, factor:1, phase:'build', part:0, counts:[], count:0, index:0,
 answer:'', solved:false, feedback:'', seed:randomSeed()};}
function restore(raw){
 try{
  const s=JSON.parse(raw);
  if(s?.version!==1 || !getWheelsRound(s.factor)||!phases.has(s.phase)||
    !Number.isSafeInteger(s.seed)||!Number.isInteger(s.index)||s.index<0||s.index>10||
    ![0,1].includes(s.part)||!Number.isInteger(s.count)||s.count<0||s.count>10||
    !Array.isArray(s.counts)||s.counts.length>10||s.counts.some(n=>!Number.isInteger(n)||n<0||n>22)||
    typeof s.solved!=='boolean'||!/^\d{0,3}$/.test(s.answer)) return initial();
  if((s.phase==='series'&&!wheelsRoundPlan(s.factor,s.seed).series)
      ||(['finalIntro','final','done'].includes(s.phase)&&s.factor!==10)) return initial();
  return {...s,feedback:['retry','shape'].includes(s.feedback)?s.feedback:''};
 }catch{return initial();}
}
const CONTAINERS = {
  monocycle:['Monociclo','Unicycle','Monociclo'], bicycle:['Bicicleta','Bicycle','Bicicleta'],
  'bar-end':['Lado de la barra','End of the bar','Lado da barra'], 'disk-pair':['Par de discos','Plate pair','Par de anilhas'],
  tray:['Bandeja','Tray','Bandeja'], 'bread-box':['Caja','Box','Caixa'], planter:['Jardinera','Planter','Jardineira'], pot:['Maceta','Pot','Vaso'],
  'train-car':['Vagón','Train car','Vagão'], 'shop-cart':['Carrito','Cart','Carrinho'], 'pencil-case':['Estuche','Pencil case','Estojo'],
  'pencil-holder':['Portalápices','Pencil cup','Porta-lápis'], 'light-panel':['Panel','Panel','Painel'], mirror:['Espejo','Mirror','Espelho'],
  'truck-side':['Lado','Side','Lado'], 'wheel-pair':['Par de ruedas','Wheel pair','Par de rodas'],
  'bone-row':['Fila de huesos','Bone row','Fileira de ossos'], 'bone-pair':['Par de huesos','Bone pair','Par de ossos']
};
const VERBS = {
 wheel:['Montar rueda','Fit a wheel','Montar uma roda'], disk:['Colocar disco','Add a plate','Colocar uma anilha'],
 bread:['Poner pan','Put in a roll','Colocar um pão'], seed:['Sembrar','Plant a seed','Plantar uma semente'],
 pencil:['Guardar lápiz','Put in a pencil','Guardar um lápis'], light:['Encender foco','Switch on a light','Acender uma luz'],
 bone:['Colocar hueso','Place a bone','Colocar um osso']
};
const labelFor=(dict,id,locale,fallback)=>dict[id]?.[({en:1,pt:2}[lang(locale)]??0)]??fallback;
function pColor(container, group, item){
 return container==='bar-end' ? item%4 : container==='disk-pair' ? group%4 : (group+item)%4;
}
function candidateAnswers(answer, seed){
 const values=[answer, answer===1?4:answer-1, answer+1, answer+2];
 const offset=Number(seed)%4;
 return values.slice(offset).concat(values.slice(0,offset));
}
export function createWheelsWorld({mount, storage, getLocale, speak=()=>undefined, onExit=()=>{}, effect=()=>{}, sceneEffect=()=>{}, onGesture=()=>{}, narrationPlaying=()=>false}){
 let state=initial(), visible=false, generation=0, countingPending=false, countingDone=false, lastGroup=null, clearDrag=null;
 const t=()=>COPY[lang(getLocale())]??COPY.es;
 const viewTitle=()=>mount.closest('section')?.querySelector('h2');
 function read(){try{return restore(storage.getItem(KEY));}catch{return initial();}}
 function save(){try{storage.setItem(KEY,JSON.stringify(state));if(state.phase==='done')storage.setItem(COMPLETED_KEY,'1');}catch{/* Offline play can continue without storage */}}
 function plan(){return wheelsRoundPlan(state.factor,state.seed);}
 function sides(){
  const r=plan(); const order=state.factor===1?['inverse','direct']:r.inverse?['direct','inverse']:['direct'];
  const orientation=order[state.part]??order[0];
  return {layout:r[orientation],orientation,last:state.part===order.length-1};
 }
 function patch(value){state={...state,...value};save();render();}
 function button(text, action, opts={}){
  // Targets/removal handles are scene-specific drag surfaces; shared Angular
  // controls own the common continue/answer/feedback actions only.
  if (opts.className?.includes('wheel-') && !opts.data?.wheelNext) {
    const b=el('button',opts.className??'btn btn-secondary',text);b.type='button';b.disabled=Boolean(opts.disabled);
    if(opts.label)b.setAttribute('aria-label',opts.label); if(opts.data)for(const [k,v] of Object.entries(opts.data))b.dataset[k]=v;
    b.addEventListener('click',action);return b;
  }
  return sharedAction(text, action, {className:opts.className??'btn btn-secondary', disabled:opts.disabled, ariaLabel:opts.label, data:opts.data});
 }
 function completed(){
  try{return storage.getItem(COMPLETED_KEY)==='1'||read().phase==='done';}catch{return false;}
 }
 function activate({replay=false}={}){
  state=read();
  countingDone=false;lastGroup=null;
  if(replay&&state.phase==='done'){
   try{storage.setItem(COMPLETED_KEY,'1');}catch{/* Offline play can continue without storage */}
   state=initial();save();
  }
  visible=true;render();announce();
 }
 function leave(){
  visible=false;generation++;countingPending=false;clearDrag?.();save();onExit();
 }
 function announce(){
  if(!visible)return;
  const labels=t(); const p=plan(); const current=state.phase==='final'?p.final[state.index]:p.review[state.index];
  if((state.phase==='review'||state.phase==='final')&&!state.solved&&current) speak(labels[8]+' '+current.expression+'?',{audioId:audioQuestion(current)});
  if(state.phase==='build'){
   const {orientation}=sides();
   speak(wheelsRoundText(state.factor,getLocale())[orientation],{audioId:'wr_prompt_'+state.factor+'_'+Number(orientation==='inverse')});
  }
  if(state.phase==='count'&&!countingPending&&!countingDone)explainAndCount();
  if(state.phase==='compare'){const {text,audioId}=wheelsEquality(state.factor,getLocale());speak(text,{audioId});}
  if(state.phase==='series'&&!state.solved)speak(labels[9],{audioId:'adv_series_gap_instruction'});
  if(state.phase==='finalIntro')speak(labels[10]+'. '+labels[11],{audioId:'wr_final_intro'});
  if(state.phase==='done')speak(labels[12],{audioId:'adv_cooldown_04'});
 }
 function enterPhase(phase, extra={}, beforeAnnounce){
  generation++;countingPending=false;countingDone=false;lastGroup=null;
  patch({phase,answer:'',index:0,solved:false,feedback:'',...extra});
  if(beforeAnnounce)beforeAnnounce();else announce();
  viewTitle()?.focus({preventScroll:true});
 }
 function nextRound(){
  if(state.factor===10){enterPhase('finalIntro');return;}
  enterPhase('build',{factor:state.factor+1,part:0,count:0,counts:[]});
 }
 function advanceReview(){
  if(!state.solved||state.phase!=='review')return;
  const p=plan(); const next=state.index+1;
  if(next===p.review.length){if(p.series)enterPhase('series');else nextRound();return;}
  patch({index:next,solved:false,feedback:''});announce();
 }
 function check(answer){
  if(!visible || !['review','final'].includes(state.phase))return;
  const p=plan(),labels=t(),final=state.phase==='final';
  const fact=(final?p.final:p.review)[state.index];
  if(!fact)return;
  const signal=resolveLearningEvent(learningMoment('answer',state.solved?'correct':state.feedback),
    {type:'choose-answer',value:answer}, value=>final?answerWheelsFinal(p.final,state.index,value).correct:value===fact.answer);
  if(!signal)return;
  if(signal.status==='retry'){
   patch({feedback:'retry'});effect('intento');speak(labels[6],{audioId:'adv_retry_01'});return;
  }
  const index=final?state.index+1:state.index;
  patch({index,solved:true,feedback:''});
  if(final&&index===p.final.length)stageCue('ruedas_rugido','dino');
  else {effect('acierto');speak(labels[7],{audioId:'evento_acierto_01'});}
 }
 function stageCue(sound, motion){
  const art=mount.querySelector('.wheels-scene-art');
  if(art && motion)art.dataset.wheelMotion=motion;
  return sceneEffect(sound);
 }
 // Group targets are the instruments and containers themselves, not a second control panel.
 const sceneTargets={
  monocycle:[[8,37,45,62],[53,37,45,62]],bicycle:[[15,31,70,66]],
  'bike-two':[[4,25,46,73],[50,25,46,73]],weights:[[12,23,38,49],[50,23,38,49]],
  bakery:[[11,38,37,40],[52,38,37,40]],nursery:[[8,47,40,34],[52,47,40,34]],
  train:[[8,25,41,54],[51,25,42,54]],school:[[13,38,36,35],[50,38,36,35]],
  theatre:[[23,22,26,57],[51,22,25,57]],truck:[[8,2,60,38],[8,40,60,45]],
  museum:[[12,22,78,28],[12,52,78,30]],
 };
 function grouping(content,p){
  const labels=t(),info=sides(),copy=wheelsRoundText(state.factor,getLocale());
  const counting=state.phase==='count';
  const steps=wheelsCountingSteps(info.layout,p.factor);
  const counts=Array.from({length:info.layout.groups},(_,i)=>counting?info.layout.perGroup:state.counts[i]||0);
  const countFor=counts.reduce((sum,n)=>sum+n,0);
  // Keep the complete count visible after the last spoken number. This makes
  // the one-wheel demonstration show “uno, dos” and leaves both wheels lit,
  // instead of collapsing back to a single or unhighlighted object.
  const step=counting?(countingDone?steps.at(-1):steps[state.count-1]):null;
  const litSteps=countingDone && p.factor===1?steps:step?[step]:[];
  const lit=new Set(litSteps.flatMap(item=>item.cells.map(c=>c.group+'-'+c.index)));
  const scene=p.factor===1?(info.layout.groups===1?'bicycle':'monocycle'):p.scene;
  const positions=info.orientation==='direct'||p.factor===1?sceneTargets[scene]:null;
  const noun=labelFor(CONTAINERS,info.layout.container,getLocale(),labels[14]);
  const action=labelFor(VERBS,info.layout.item,getLocale(),labels[3]);
  const adjust=(group,delta)=>{
   if(!Number.isInteger(group)||group<0||group>=counts.length||!visible||!mount.contains(content)||state.phase!=='build')return;
   if(delta<0&&!counts[group])return;
   if(delta>0&&(countFor>=2*p.factor+2||counts[group]>=info.layout.perGroup+2))return;
   counts[group]=Math.max(0,counts[group]+delta);
   lastGroup=counts[group]?group:counts.findIndex(n=>n>0);
   patch({counts,feedback:''});
   if(delta===1&&p.factor===2&&counts[group]===info.layout.perGroup)stageCue('ruedas_bici','bike');
   const target=delta<0
    ? mount.querySelector('[data-wheel-remove="'+group+'"]')??mount.querySelector('[data-wheel-target="'+group+'"]')
    : mount.querySelector('[data-wheel-target="'+group+'"]');
   target?.focus({preventScroll:true});
  };
  const remove=group=>button('−',()=>adjust(group,-1),{
   className:'wheel-remove-piece',label:labels[4]+' · '+noun+' '+(group+1),data:{wheelRemove:String(group)}
  });
  const target=group=>{
   const b=button('',()=>adjust(group,1),{className:'wheel-scenic-target',label:action+' · '+noun+' '+(group+1),data:{wheelTarget:String(group)}});
   b.addEventListener('dragover',event=>event.preventDefault());
   b.addEventListener('drop',event=>{event.preventDefault();if(event.dataTransfer?.getData('application/x-multiplo-piece')==='wheels')adjust(group,1);});
   return b;
  };
  content.dataset.wheelOrientation=info.orientation;
  const wording=counting?wheelsGroupingExplanation(p.factor,info.orientation,getLocale()).text:copy[info.orientation];
  content.append(createAdventurePrompt(wording,{className:'wheel-instruction'}));
  if(positions){
   const surface=el('div','wheel-scene-surface');const art=drawWheelsScene(scene,{round:p.factor,placed:countFor,counts,variant:info.orientation,label:copy.title});
   if(art){
    const places=[...art.querySelectorAll('[data-placement], [data-bone-state]')];
    places.forEach((node,i)=>{
     let group,index;
     if(p.factor===6){group=Math.floor(i/6);index=[0,3,1,4,2,5][i%6];}
     else {group=Math.floor(i/info.layout.perGroup);index=i%info.layout.perGroup;}
     if(lit.has(group+'-'+index))node.classList.add('is-lit');
    });
    surface.append(art);
   }
   positions.forEach(([left,top,width,height],group)=>{
    const hit=el('div','wheel-scene-zone');hit.style.cssText='left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%';
    if(!counting)hit.append(target(group));
    const overflow=counts[group]-info.layout.perGroup;
    if(overflow>0){
     const extras=el('span','wheel-extra');
     for(let j=0;j<overflow;j++)extras.append(drawWheelsItem(info.layout.item));
     hit.append(extras);
    }
    if(!counting&&counts[group])hit.append(remove(group));
    surface.append(hit);
   });
   content.append(surface);
  }else{
   const grid=el('div','wheel-group-grid');
   for(let group=0;group<info.layout.groups;group++){
    const tile=counting?el('div','wheel-scenic-target'):target(group);
    tile.dataset.wheelVessel=info.layout.container;
    if(counting)tile.setAttribute('aria-label',noun+' '+(group+1));
    const row=el('span','wheel-items');
    for(let j=0;j<counts[group];j++){
     const piece=el('span','wheel-piece'+(lit.has(group+'-'+j)?' is-lit':''));
     piece.append(drawWheelsItem(info.layout.item,{color:pColor(info.layout.container,group,j)}));row.append(piece);
    }
    tile.append(row);
    if(!counting){
     const slot=el('div','wheel-group-slot');slot.append(tile);
     if(counts[group])slot.append(remove(group));
     grid.append(slot);
    }else grid.append(tile);
   }
   content.append(grid);
  }
  if(!counting){
   const tray=el('div','wheel-workbench');
   const source=button('',()=>{
    if(info.layout.groups===1){adjust(0,1);return;}
    content.querySelectorAll('[data-wheel-target]').forEach(e=>e.classList.add('wheel-target-cue'));
   },{className:'wheel-source',label:action});source.draggable=true;
   source.append(drawWheelsItem(info.layout.item));
   source.addEventListener('dragstart',event=>event.dataTransfer?.setData('application/x-multiplo-piece','wheels'));
   clearDrag=bindTouchDrop(source,{root:content,targetSelector:'[data-wheel-target]',
    onDrop:destination=>adjust(Number(destination.dataset.wheelTarget),1)});
   const undo=button('↶',()=>adjust(lastGroup??counts.findIndex(n=>n>0),-1),{className:'wheel-undo',label:labels[4],disabled:!countFor,data:{wheelUndo:'true'}});
   undo.hidden=!countFor;
   tray.append(source,undo);content.append(tray);
   content.append(button(labels[2],()=>{
    if(!isWheelsGroupingCorrect(info.layout,counts)){patch({feedback:'shape'});effect('intento');speak(labels[18],{audioId:'adv_retry_01'});return;}
    enterPhase('count',{counts,count:0},()=>{
     const cue=info.orientation==='direct'&&{6:['ruedas_tren','depart'],8:['ruedas_aplauso','stage'],9:['ruedas_camion','depart']}[state.factor];
     const player=cue&&stageCue(...cue);
     if(!player){announce();return;}
     const active=generation;
     let waiting=true;
     const next=()=>{
      if(!waiting)return;
      waiting=false;clearTimeout(backup);
      if(visible&&generation===active)announce();
     };
     const backup=setTimeout(next,1650);
     player.addEventListener('ended',next,{once:true});
     player.addEventListener('error',next,{once:true});
    });
   },{className:'btn btn-primary btn-large',data:{wheelNext:'group'}}));
   return;
  }
  if(step&&!countingDone){
   const tally=el('strong','wheel-tally',step.total);tally.setAttribute('aria-live','polite');content.append(tally);
  }
  if(learningMoment('explain','pending',countingDone).canContinue){
   content.append(el('p','wheel-equation',info.layout.expression+' = '+p.factor*2));
   content.append(button(labels[2],()=>{
    if(info.last)enterPhase(p.inverse?'compare':'review');else enterPhase('build',{part:1,counts:[],count:0});
   },{className:'btn btn-primary btn-large',data:{wheelNext:'count'}}));
  }
 }
 function explainAndCount(){
  if(countingPending||countingDone)return;
  const active=generation,{orientation}=sides();
  const {text,audioId}=wheelsGroupingExplanation(state.factor,orientation,getLocale());
  countingPending=true;
  waitForLearningMedia(onComplete=>speak(text,{audioId,onComplete}),{
   isCurrent:()=>visible&&generation===active,settle:runCount,timeout:6200,
  });
 }
 function runCount(){
  const active=generation,steps=wheelsCountingSteps(sides().layout,state.factor);
  const current=()=>visible&&generation===active;
  countingPending=true;
  runLearningCount({steps,getIndex:()=>state.count,isCurrent:current,
   play:(step,show,onComplete)=>speak(String(step.total),{
    audioId:audioCount(step.total),
    onMedia:media=>media?.addEventListener('playing',show,{once:true}),onComplete,
   }),
   highlight:()=>patch({count:state.count+1}),
   done:()=>{countingPending=false;countingDone=true;render();},
  });
 }
 function compare(content,p){
  const sc=document.createElement('div');sc.className='wheel-comparison';
  const labels=t();
  const put=[p.direct,p.inverse];
  for(const layout of put){
   const panel=el('div','wheel-compare-panel');
   panel.append(el('p','wheel-equation',layout.expression+' = '+p.factor*2));
   const items=el('div','wheel-compare-items');
   for(let i=0;i<layout.groups;i++){
    const g=el('span','wheel-compare-group');g.setAttribute('aria-label',String(layout.perGroup));
    for(let j=0;j<layout.perGroup;j++){
     const part=el('span','wheel-piece');
     part.append(drawWheelsItem(layout.item,{color:pColor(layout.container,i,j)}));g.append(part);
    }
    items.append(g);
   }
   panel.append(items);sc.append(panel);
  }
  content.append(createAdventurePrompt(wheelsEquality(state.factor,getLocale()).text,{className:'wheel-instruction'}),sc,
    button(labels[2],()=>enterPhase('review'),{className:'btn btn-primary btn-large',data:{wheelNext:'compare'}}));
 }
 function questioning(content,p){
  const labels=t(),final=state.phase==='final';
  if(final){
   const art=drawWheelsScene('museum',{placed:state.index,final:true,label:labels[16]+': '+state.index*2+' / 20'});
   if(art)content.append(art);const progress=el('p','wheel-progress',labels[16]+': '+state.index*2+' / 20');progress.setAttribute('aria-live','polite');content.append(progress);
  }
  const fact=(final?p.final:p.review)[Math.max(0,state.index-(final&&state.solved?1:0))];
  if(fact){
   const moment=learningMoment('answer',state.solved?'correct':state.feedback);
   content.prepend(renderLearningPrompt(moment,labels[8]+'…',{className:'wheel-instruction'}));
   if(!final){
    const round=getWheelsRound(Math.max(fact.a===2?fact.b:fact.a,1))??p;
    const layout=(round.inverse&&fact.a===round.inverse.groups&&fact.b===round.inverse.perGroup)?round.inverse:round.direct;
    const art=drawWheelsScene(round.scene,{placed:layout.groups*layout.perGroup,round:round.factor,
      variant:layout===round.inverse?'inverse':'direct'});
    art.setAttribute('aria-hidden','true');content.append(art);
   }
   const expression=el('p','wheel-equation',fact.expression+(state.solved?' = '+fact.answer:''));content.append(expression);
   if(moment.canChoose)content.append(renderLearningOptions({
    values:candidateAnswers(fact.answer,state.seed+state.index), moment,
    label:labels[8], dataKey:'wheelAnswer', onChoose:check,
   }));
   content.append(renderLearningFeedback(moment,{correct:labels[7],retry:labels[6]}));
  }
  const moment=learningMoment('answer',state.solved?'correct':state.feedback);
  if(moment.canContinue){
   content.append(renderLearningContinue({label:labels[2],moment,onContinue:()=>{
    if(!final)advanceReview();
    else if(state.index>=p.final.length)enterPhase('done',{index:p.final.length});
    else{patch({solved:false});announce();}
   },data:{wheelNext:final?'final':'review'}}));
  }
 }
 function series(content,p){
  const labels=t(),task=p.series;
  content.append(createAdventurePrompt(labels[9],{className:'wheel-instruction'}));
  const list=el('div','wheel-series');list.setAttribute('role','group');list.setAttribute('aria-label',labels[21]);
  for(const value of task.values){
   if(value!==null){list.append(el('span','',value));continue;}
   const hole=el('span','wheel-series-hole');hole.setAttribute('aria-label',labels[21]);
   for(let i=0;i<String(task.answer).length;i++)hole.append(el('span','wheel-series-digit',state.answer[i]??''));
   list.append(hole);
  }
  content.append(list);
  if(state.solved){content.append(button(labels[2],nextRound,{className:'btn btn-primary btn-large',data:{wheelNext:'series'}}));return;}
  const keys=el('div','wheel-keypad');
  for(const key of ['1','2','3','4','5','6','7','8','9','0','⌫']){
   keys.append(button(key,()=>{patch({answer:key==='⌫'?state.answer.slice(0,-1):(state.answer+key).slice(0,3),feedback:''});mount.querySelector('[data-wheel-key="'+key+'"]')?.focus({preventScroll:true});},{label:key==='⌫'?labels[17]:key,data:{wheelKey:key}}));
  }
  content.append(keys,button(labels[2],()=>{
   if(!state.answer)return;
   const ok=Number(state.answer)===task.answer;
   patch({solved:ok,answer:ok?state.answer:'',feedback:ok?'':'retry'});
   effect(ok?'avance':'intento');speak(ok?labels[7]:labels[6],{audioId:ok?'evento_acierto_05':'adv_retry_01'});
  },{className:'btn btn-primary btn-large',disabled:!state.answer,data:{wheelNext:'series'}}));
 }
 function render(){
  if(!visible)return;
  clearDrag?.();clearDrag=null;
  const p=plan(),labels=t();const title=viewTitle();
  if(title){
   const special=state.phase==='finalIntro'||state.phase==='done';
   title.textContent=state.phase==='done'?labels[12]:state.phase==='finalIntro'?labels[10]:labels[0];
   title.classList.toggle('wheel-hidden-heading',!special);
   makeSpokenText(title.parentElement,'#heading-ruedas',getLocale(),()=>{
    if(!visible||!['finalIntro','done'].includes(state.phase)||narrationPlaying())return;
    onGesture();announce();
   });
   title.tabIndex=special?0:-1;
   if(special)title.setAttribute('role','button');else title.removeAttribute('role');
  }
  const content=el('div','wheel-screen mm-clean');content.dataset.wheelPhase=state.phase;content.dataset.wheelFactor=state.factor;
  if(state.phase==='build'||state.phase==='count')grouping(content,p);
  if(state.phase==='compare')compare(content,p);
  if(state.phase==='review'||state.phase==='final')questioning(content,p);
  if(state.phase==='finalIntro'){
   const art=drawWheelsScene('museum',{placed:0,final:true,label:labels[16]+': 0 / 20'});if(art)content.append(art);
   content.prepend(createAdventurePrompt(labels[11],{className:'wheel-instruction'}));
   content.append(button(labels[2],()=>enterPhase('final'),{className:'btn btn-primary btn-large',data:{wheelNext:'final-intro'}}));
  }
  if(state.phase==='series')series(content,p);
  if(state.phase==='done'){
   const art=drawWheelsScene('museum',{placed:10,final:true,label:labels[16]+': 20 / 20'});if(art)content.append(art);
   content.append(button(labels[13],leave,{className:'btn btn-primary btn-large',data:{wheelNext:'map'}}));
  }
  if(state.feedback&&!['review','final'].includes(state.phase)){const report=el('p','wheel-feedback',state.feedback==='shape'?labels[18]:labels[6]);report.setAttribute('role','status');content.append(report);}
  if(state.phase!=='done'){
   content.append(renderLearningExit({label:labels[1],onExit:leave,data:{wheelExit:'true'}}));
  }
  makeSpokenText(content,'.wheel-instruction,.wheel-equation,.wheel-tally',getLocale(),(line)=>{
   if(!visible||narrationPlaying())return;
   onGesture();
   if(state.phase==='count'){
    if(!countingDone||countingPending)return;
    generation++;countingDone=false;patch({count:0});explainAndCount();return;
   }
   if(state.phase==='review'||state.phase==='final'){
    if(state.solved&&line.classList.contains('wheel-instruction')){speak(labels[7],{audioId:'evento_acierto_01'});return;}
    const q=(state.phase==='final'?p.final:p.review)[Math.max(0,state.index-(state.phase==='final'&&state.solved?1:0))];
    if(q)speak(labels[8]+' '+q.expression+'?',{audioId:audioQuestion(q)});
    return;
   }
   if(state.phase==='series'&&state.solved){speak(labels[7],{audioId:'evento_acierto_05'});return;}
   announce();
  });
  mount.replaceChildren(content);
 }
 function refreshLocale(){
  if(!visible)return;
  generation++;countingPending=false;
  if(state.phase==='count'&&!countingDone)state={...state,count:0};
  render();announce();
 }
 return {activate,render,refreshLocale,hide(){visible=false;generation++;countingPending=false;clearDrag?.();},completed};
}
