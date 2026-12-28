import { getWheelsRound, wheelsRoundText, wheelsRoundPlan, wheelsCountingSteps,
  isWheelsGroupingCorrect, wheelsFinalFacts, answerWheelsFinal } from './mundo-ruedas-plan.js';
import { drawWheelsScene, drawWheelsItem } from './mundo-ruedas-art.js';
import { wheelsComparisonText } from './mundo-ruedas-comparisons.js';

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
export function createWheelsWorld({mount, storage, getLocale, speak=()=>undefined, onExit=()=>{}, effect=()=>{}, sceneEffect=()=>{}}){
 let state=initial(), visible=false, generation=0, countingPending=false;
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
  const b=el('button',opts.className??'btn btn-secondary',text);b.type='button';b.disabled=Boolean(opts.disabled);
  if(opts.label)b.setAttribute('aria-label',opts.label); if(opts.data)for(const [k,v] of Object.entries(opts.data))b.dataset[k]=v;
  b.addEventListener('click',action);return b;
 }
 function completed(){
  try{return storage.getItem(COMPLETED_KEY)==='1'||read().phase==='done';}catch{return false;}
 }
 function activate({replay=false}={}){
  state=read();
  if(replay&&state.phase==='done'){
   try{storage.setItem(COMPLETED_KEY,'1');}catch{/* Offline play can continue without storage */}
   state=initial();save();
  }
  visible=true;render();announce();
 }
 function leave(){
  visible=false;generation++;countingPending=false;save();onExit();
 }
 function announce(){
  if(!visible)return;
  const labels=t(); const p=plan(); const current=state.phase==='final'?p.final[state.index]:p.review[state.index];
  if((state.phase==='review'||state.phase==='final')&&!state.solved&&current) speak(labels[8]+' '+current.expression+'?',{audioId:audioQuestion(current)});
  if(state.phase==='build'){
   const {orientation}=sides();
   speak(wheelsRoundText(state.factor,getLocale())[orientation],{audioId:'wr_prompt_'+state.factor+'_'+Number(orientation==='inverse')});
  }
  if(state.phase==='compare')speak(wheelsComparisonText(state.factor,getLocale()),{audioId:'wr_compare_'+state.factor});
  if(state.phase==='series'&&!state.solved)speak(labels[9],{audioId:'adv_series_gap_instruction'});
  if(state.phase==='finalIntro')speak(labels[10]+'. '+labels[11],{audioId:'wr_final_intro'});
  if(state.phase==='done')speak(labels[12],{audioId:'adv_cooldown_04'});
 }
 function enterPhase(phase, extra={}){
  generation++;countingPending=false;
  patch({phase,answer:'',index:0,solved:false,feedback:'',...extra});
  announce(); viewTitle()?.focus({preventScroll:true});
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
  if(state.solved||!visible)return;
  const p=plan(),labels=t();
  if(state.phase==='review'){
   const q=p.review[state.index];
   if(!q)return;
   if(answer!==q.answer){patch({feedback:'retry'});effect('intento');speak(labels[6],{audioId:'adv_retry_01'});return;}
   patch({solved:true,feedback:''});effect('acierto');speak(labels[7],{audioId:'evento_acierto_01'});return;
  }
  if(state.phase!=='final')return;
  const f=answerWheelsFinal(p.final,state.index,answer);
  if(!f.correct){patch({feedback:'retry'});effect('intento');speak(labels[6],{audioId:'adv_retry_01'});return;}
  patch({index:f.completed,solved:true,feedback:''});
  if(f.done) stageCue('ruedas_rugido','dino');
  else {effect('acierto');speak(labels[7],{audioId:'evento_acierto_01'});}
 }
 function stageCue(sound, motion){
  const art=mount.querySelector('.wheels-scene-art');
  if(art && motion)art.dataset.wheelMotion=motion;
  sceneEffect(sound);
 }
 function groupBoard(scene, info, counting){
  const labels=t(),grid=el('div','wheel-group-grid');const cells=new Map();
  const countFor=group=>counting ? info.layout.perGroup : state.counts[group]||0;
  const noun=labelFor(CONTAINERS,info.layout.container,getLocale(),labels[14]);
  const action=labelFor(VERBS,info.layout.item,getLocale(),labels[3]);
  for(let group=0;group<info.layout.groups;group++){
   const wrap=el('div','wheel-group');wrap.setAttribute('aria-label',noun+' '+(group+1));
   const row=el('div','wheel-items');row.dataset.wheelContainer=info.layout.container;
   for(let j=0;j<countFor(group);j++){
    const piece=el('span','wheel-piece');piece.append(drawWheelsItem(info.layout.item,{color:(pColor(info.layout.container,group,j))}));
    cells.set(group+'-'+j,piece);row.append(piece);
   }
   wrap.append(el('span','wheel-group-name',noun+' '+(group+1)),row);
   if(!counting){
    const controls=el('div','wheel-controls');
    const adjust=delta=>{
     const counts=Array.from({length:info.layout.groups},(_,i)=>state.counts[i]||0);
     const total=counts.reduce((a,b)=>a+b,0);
     if(delta>0&&total>=info.layout.groups*info.layout.perGroup+2)return;
     counts[group]=Math.max(0,counts[group]+delta);
     patch({counts,feedback:''});
     if(state.factor===2&&delta===1&&counts[group]===info.layout.perGroup)stageCue('ruedas_bici','bike');
     mount.querySelector('[data-wheel-control="'+group+':'+delta+'"]')?.focus({preventScroll:true});
    };
    controls.append(button('−',()=>adjust(-1),{disabled:!countFor(group),label:labels[4]+' · '+noun+' '+(group+1),data:{wheelControl:group+':-1'}}),
      button('+ '+action,()=>adjust(1),{disabled:state.counts.reduce((a,b)=>a+b,0)>=info.layout.groups*info.layout.perGroup+2,label:action+' · '+noun+' '+(group+1),data:{wheelControl:group+':1'}}));
    wrap.append(controls);
   }
   grid.append(wrap);
  }
  if(counting){
   const steps=wheelsCountingSteps(info.layout,state.factor);
   if(state.count>0)for(const cell of steps[Math.min(state.count,steps.length)-1].cells)cells.get(cell.group+'-'+cell.index)?.classList.add('is-lit');
  }
  scene.append(grid);return cells;
 }
 function grouping(content,p){
  const labels=t(), info=sides(), copy=wheelsRoundText(state.factor,getLocale());
  const counting=state.phase==='count';
  content.dataset.wheelOrientation=info.orientation;
  const instruction=el('p','wheel-instruction',counting?labels[5]:copy[info.orientation]);content.append(instruction);
  const steps=wheelsCountingSteps(info.layout,p.factor);
  const art=drawWheelsScene(state.factor===1?(info.layout.groups===1?'bicycle':'monocycle'):p.scene,{round:p.factor,placed:counting?info.layout.groups*info.layout.perGroup:state.counts.reduce((a,b)=>a+b,0),counts:counting?Array(info.layout.groups).fill(info.layout.perGroup):state.counts,variant:info.orientation,label:copy.title});
  if(art)content.append(art);
  groupBoard(content,info,counting);
  if(!counting){
   content.append(button(labels[2],()=>{
    const counts=Array.from({length:info.layout.groups},(_,i)=>state.counts[i]||0);
    if(!isWheelsGroupingCorrect(info.layout,counts)){patch({feedback:'shape'});effect('intento');speak(labels[18],{audioId:'adv_retry_01'});return;}
    enterPhase('count',{counts,count:0});
    if(info.orientation==='direct') {
     const cue={6:['ruedas_tren','depart'],8:['ruedas_aplauso','stage'],9:['ruedas_camion','depart']}[state.factor];
     if(cue)stageCue(...cue);
    }
   },{className:'btn btn-primary',data:{wheelNext:'group'}}));
   return;
  }
  const current=steps[state.count-1];
  if(current){
   const tally=el('strong','wheel-tally',current.total);tally.setAttribute('aria-live','polite');content.append(tally);
  }
  if(state.count<steps.length){
   content.append(button(labels[5],()=>{
    if(countingPending)return;
    const active=generation;countingPending=true;render();
    const begin=()=>{
     if(!visible||generation!==active)return;
     const step=steps[state.count];
     if(!step){countingPending=false;render();mount.querySelector('[data-wheel-next="count"]')?.focus({preventScroll:true});return;}
     let committed=false, completed=false;
     const showCount=()=>{
      if(committed||!visible||generation!==active)return;
      committed=true;patch({count:state.count+1});
     };
     const finish=()=>{
      if(completed||!visible||generation!==active)return;
      completed=true;
      const withoutAudio=!committed;showCount();
      if(withoutAudio)setTimeout(begin,320);else queueMicrotask(begin);
     };
     const result=speak(String(step.total),{
      audioId:audioCount(step.total),
      onMedia:media=>media?.addEventListener('playing',showCount,{once:true}),
      onComplete:finish
     });
     if(result?.catch)result.catch(finish);
     else if(!result)finish();
    };
    begin();
   },{className:'btn btn-primary',disabled:countingPending,data:{wheelNext:'count'}}));
  }else{
   content.append(el('p','wheel-equation',info.layout.expression+' = '+p.factor*2));
   content.append(button(labels[2],()=>{
    if(info.last)enterPhase(p.inverse?'compare':'review');else enterPhase('build',{part:1,counts:[],count:0});
   },{className:'btn btn-primary',data:{wheelNext:'count'}}));
  }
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
  content.append(sc,el('p','wheel-instruction',wheelsComparisonText(state.factor,getLocale())),
    button(labels[2],()=>enterPhase('review'),{className:'btn btn-primary',data:{wheelNext:'compare'}}));
 }
 function questioning(content,p){
  const labels=t(),final=state.phase==='final';
  if(final){
   content.append(el('p','wheel-instruction',labels[11]));
   const art=drawWheelsScene('museum',{placed:state.index,final:true,label:labels[16]+': '+state.index*2+' / 20'});
   if(art)content.append(art);const progress=el('p','wheel-progress',labels[16]+': '+state.index*2+' / 20');progress.setAttribute('aria-live','polite');content.append(progress);
  }
  const fact=(final?p.final:p.review)[Math.max(0,state.index-(final&&state.solved?1:0))];
  if(fact){
   const expression=el('p','wheel-equation',fact.expression+(state.solved?' = '+fact.answer:''));content.append(expression);
   if(!state.solved){
    const controls=el('div','wheel-choice-grid');
    for(const a of candidateAnswers(fact.answer,state.seed+state.index))controls.append(button(String(a),()=>check(a),{data:{wheelAnswer:String(a)}}));
    content.append(controls);
   }
  }
  if(state.solved){
   content.append(button(labels[2],()=>{
    if(!final)advanceReview();
    else if(state.index>=p.final.length)enterPhase('done',{index:p.final.length});
    else{patch({solved:false});announce();}
   },{className:'btn btn-primary',data:{wheelNext:final?'final':'review'}}));
  }
 }
 function series(content,p){
  const labels=t(),task=p.series;
  content.append(el('p','wheel-instruction',labels[9]));
  const list=el('div','wheel-series');list.setAttribute('role','group');list.setAttribute('aria-label',labels[21]);
  for(const value of task.values)list.append(el('span',value===null?'wheel-series-hole':'',value===null?(state.solved?task.answer:state.answer||'□'):value));
  content.append(list);
  if(state.solved){content.append(button(labels[2],nextRound,{className:'btn btn-primary',data:{wheelNext:'series'}}));return;}
  const keys=el('div','wheel-keypad');
  for(const key of ['1','2','3','4','5','6','7','8','9','0','⌫']){
   keys.append(button(key,()=>{patch({answer:key==='⌫'?state.answer.slice(0,-1):(state.answer+key).slice(0,3),feedback:''});mount.querySelector('[data-wheel-key="'+key+'"]')?.focus({preventScroll:true});},{label:key==='⌫'?labels[17]:key,data:{wheelKey:key}}));
  }
  content.append(keys,button(labels[2],()=>{
   if(!state.answer)return;
   const ok=Number(state.answer)===task.answer;
   patch({solved:ok,answer:ok?state.answer:'',feedback:ok?'':'retry'});
   effect(ok?'avance':'intento');speak(ok?labels[7]:labels[6],{audioId:ok?'evento_acierto_05':'adv_retry_01'});
  },{className:'btn btn-primary',disabled:!state.answer,data:{wheelNext:'series'}}));
 }
 function render(){
  if(!visible)return;
  const p=plan(),labels=t();const title=viewTitle();
  if(title)title.textContent=['finalIntro','final'].includes(state.phase)?labels[10]:state.phase==='done'?labels[12]:labels[0];
  const content=el('div','wheel-screen');content.dataset.wheelPhase=state.phase;content.dataset.wheelFactor=state.factor;
  const top=el('div','wheel-head');const sceneLabel=state.phase==='review'?labels[20]:wheelsRoundText(state.factor,getLocale()).title;
  top.append(el('h3','wheel-scene-name',sceneLabel),el('span','wheel-round',labels[15]+' '+state.factor+' / 10'));content.append(top);
  if(state.phase==='build'||state.phase==='count')grouping(content,p);
  if(state.phase==='compare')compare(content,p);
  if(state.phase==='review'||state.phase==='final')questioning(content,p);
  if(state.phase==='finalIntro'){
   const art=drawWheelsScene('museum',{placed:0,final:true,label:labels[16]+': 0 / 20'});if(art)content.append(art);
   content.append(el('p','wheel-instruction',labels[11]));
   content.append(button(labels[2],()=>enterPhase('final'),{className:'btn btn-primary',data:{wheelNext:'final-intro'}}));
  }
  if(state.phase==='series')series(content,p);
  if(state.phase==='done'){
   const art=drawWheelsScene('museum',{placed:10,final:true,label:labels[16]+': 20 / 20'});if(art)content.append(art);
   content.append(button(labels[13],leave,{className:'btn btn-primary',data:{wheelNext:'map'}}));
  }
  if(state.feedback){const report=el('p','wheel-feedback',state.feedback==='shape'?labels[18]:labels[6]);report.setAttribute('role','status');content.append(report);}
  if(state.phase!=='done')content.append(button(labels[1],leave,{className:'btn btn-secondary wheel-exit',data:{wheelExit:'true'}}));
  mount.replaceChildren(content);
 }
 return {activate,render,hide(){visible=false;generation++;countingPending=false;},completed};
}
