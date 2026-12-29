import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createReadStream,existsSync,statSync,readFileSync} from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';

const mime={'.js':'text/javascript','.json':'application/json','.html':'text/html; charset=utf-8',
 '.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml'};
const source='[data-trio-source]', target='[data-trio-group="0"]', prompt='[data-trio-prompt]';
const success=/(?:\/)(?:evento_acierto_0[1-6]|mm_acierto0[23])\.mp3$/.source;
async function open(t,{locale='es-419',width=360,height=750,touch=true,mute=false}={}){
 const root=process.cwd(), staging=process.env.MULTIPLO_STAGING_URL;
 let base;
 if(staging){
  const parsed=new URL(staging);
  assert.equal(parsed.protocol,'http:');
  assert.equal(parsed.username+parsed.password+parsed.search+parsed.hash,'');
  assert.equal(parsed.pathname,'/');
  assert.ok(['127.0.0.1','localhost'].includes(parsed.hostname) || parsed.origin==='http://192.168.0.194:8101',
   'Solo loopback y el Staging LAN de Múltiplo autorizado');
  base=parsed.origin;
 }
 const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html'));
  if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',mime[path.extname(f)]??'application/octet-stream');createReadStream(f).pipe(res);
 });
 if(!base)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 let browser;
 t.after(async()=>{await browser?.close();if(server.listening)await new Promise(ok=>server.close(ok));});
 browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
 const url=base||'http://127.0.0.1:'+server.address().port;
 const page=await browser.newPage();
 await page.setViewport({width,height,isMobile:touch,hasTouch:touch});
 if(mute)await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await page.setRequestInterception(true);
 page.on('request',req=>{
  const u=req.url();
  return u.startsWith(url+'/')||u.startsWith('data:')||u.startsWith('blob:')?req.continue():req.abort();
 });
 await page.evaluateOnNewDocument(()=>{
  const play=HTMLMediaElement.prototype.play;
  window.trioUxAudio=[];
  HTMLMediaElement.prototype.play=function(){
   this.playbackRate=4;
   const record={};
   this.addEventListener('playing',()=>{record.src=this.currentSrc||this.src;window.trioUxAudio.push(record);},{once:true});
   for(const evt of ['ended','pause','error'])this.addEventListener(evt,()=>{record.done=true;},{once:true});
   return play.call(this);
  };
 });
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const act=async selector=>{
  await page.waitForSelector(selector,{visible:true,timeout:12000});
  await page.$eval(selector,node=>node.scrollIntoView({block:'center',inline:'nearest'}));
  await page[touch?'tap':'click'](selector);
 };
 await act('.language-flag[data-locale="'+locale+'"]');
 await act('#btn-cover-play:not([disabled])');
 if(mute)await page.evaluate(()=>{const app=window.__multiploApp;if(app.isSoundEnabled()) app.toggleSound();window.trioUxAudio=[];});
 if(mute)assert.equal(await page.evaluate(()=>window.__multiploApp.isSoundEnabled()),false);
 const mapName=await page.$eval('#btn-world-trio [data-trio-world-name]',e=>e.textContent);
 await act('#btn-world-trio');
 await page.waitForSelector('#view-trio.view-active',{visible:true});
 return {page,act,mapName};
}
const coords=(page,s)=>page.$eval(s,e=>{const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};});
const count=page=>page.$$eval(target+' .trio-slot.is-filled',nodes=>nodes.length);

for(const pointer of ['touch','pen','mouse']){
 test('Trío: arrastre '+pointer+' con destino visible',{timeout:50000},async t=>{
  const {page,mapName}=await open(t,{touch:pointer==='touch',width:pointer==='touch'?360:980});
  const cdp=await page.createCDPSession(), origin=await page.evaluate(()=>performance.timeOrigin);
  const heading=await page.$eval('#view-trio',e=>{
   const h=document.getElementById(e.getAttribute('aria-labelledby')),b=h.getBoundingClientRect();
   return {label:h.textContent,width:b.width,height:b.height};
  });
  assert.equal(heading.label,mapName);
  assert.ok(heading.width<=1&&heading.height<=1,'El título no ocupa espacio visual');
  const ax=await cdp.send('Accessibility.getFullAXTree');
  assert.ok(ax.nodes.some(n=>!n.ignored&&n.role?.value==='region'&&n.name?.value===mapName),'Se conserva el nombre accesible de la región');
  const s=await coords(page,source),z=await coords(page,target);
  if(pointer==='mouse'){
   await page.setDragInterception(true);
   await page.mouse.dragAndDrop(s,z);
  }else{
   const send=(kind,p)=>pointer==='touch'
    ?cdp.send('Input.dispatchTouchEvent',{type:{down:'touchStart',move:'touchMove',up:'touchEnd',cancel:'touchCancel'}[kind],touchPoints:p?[{...p,id:1}]:[]})
    :cdp.send('Input.dispatchMouseEvent',{type:{down:'mousePressed',move:'mouseMoved',up:'mouseReleased'}[kind],...p,pointerType:'pen',button:'left',buttons:kind==='up'?0:1,clickCount:kind==='move'?0:1});
   const move=async()=>{
    await send('down',s);
    for(let i=1;i<=5;i++)await send('move',{x:s.x+(z.x-s.x)*i/5,y:s.y+(z.y-s.y)*i/5});
   };
   await move();
   await page.waitForSelector('.mm-drag-ghost',{visible:true,timeout:4000});
   const flying=await page.$eval('.mm-drag-ghost',(el,{x,y})=>{
    const b=el.getBoundingClientRect();
    return {width:b.width,height:b.height,events:getComputedStyle(el).pointerEvents,
     destination:document.elementFromPoint(x,y)?.closest('[data-trio-group]')?.dataset.trioGroup};
   },z);
   assert.ok(Math.abs(flying.width-33)<=1&&Math.abs(flying.height-33)<=1,JSON.stringify(flying));
   assert.equal(flying.events,'none');
   assert.equal(flying.destination,'0');
   if(pointer==='touch'){
    await send('cancel');
    assert.equal(await page.$('.mm-drag-ghost'),null);
    assert.equal(await count(page),0);
    await move();
   }
   await send('up',pointer==='pen'?z:undefined);
  }
  await page.waitForFunction(s=>document.querySelectorAll(s+' .trio-slot.is-filled').length===1,{timeout:4000},target);
  assert.equal(await page.$('.mm-drag-ghost'),null);
  assert.equal(await page.evaluate(()=>performance.timeOrigin),origin);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(pointer==='touch'){
   await page.setViewport({width:320,height:320,isMobile:true,hasTouch:true});
   const free=await page.evaluate(async()=>{
    window.scrollTo(0,0);document.body.scrollTop=0;
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
    const y=Math.floor(innerHeight*.8);
    const x=[5,12,20,32,48,80,120].find(x=>{
     const el=document.elementFromPoint(x,y);
     if(!el||el.closest('button,a,input,[draggable=true]'))return false;
     for(let e=el;e;e=e.parentElement)if(!/^(auto|manipulation)$|pan-y|pan-up/.test(getComputedStyle(e).touchAction))return false;
     return true;
    });
    return {x,y,top:document.querySelector('[data-trio-source]').getBoundingClientRect().top};
   });
   assert.ok(Number.isFinite(free.x),'Hay un área desplazable distinta de la fuente');
   const send=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{...p,id:1}]:[]});
   await send('touchStart',{x:free.x,y:free.y});
   for(let i=1;i<=8;i++){
    await send('touchMove',{x:free.x,y:free.y-i*22});
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(ok)));
   }
   await send('touchEnd');
   await page.waitForFunction(p=>document.querySelector('[data-trio-source]').getBoundingClientRect().top<p-20,{timeout:4000},free.top);
   assert.equal(await count(page),1,'Desplazar no mueve las piezas');
   assert.equal(await page.$('.mm-drag-ghost'),null);
  }
 });
}

for(const [locale,mute] of [['es-419',false],['en-US',false],['pt-BR',false],['pt-BR',true]]){
 test('Trío: variedad, reintento y repetición '+locale+(mute?' (sin audio)':''),{timeout:90000},async t=>{
  const {page,act}=await open(t,{locale,mute});
  const read=f=>JSON.parse(readFileSync(f)).entries.filter(e=>e.locale===locale);
  const entries=read('assets/audio/editorial/'+locale+'/manifest.json');
  if(locale==='es-419')entries.push(...read('assets/audio/mundo-manzana/manifest.json'));
  const known=new Map(entries.map(e=>[e.audio_id+'.mp3',e]));
  const clips=()=>page.evaluate(s=>window.trioUxAudio.filter(x=>new RegExp(s).test(x.src)),success);
  const waitClips=async n=>page.waitForFunction((s,n)=>window.trioUxAudio.filter(x=>new RegExp(s).test(x.src)&&x.done).length>=n,{timeout:12000},success,n);
  const labels=new Set(),shows=new Set();
  for(let i=0;i<3;i++){
   const phase=await page.$eval('.trio-activity',e=>e.dataset.trioPhase);
   if(phase==='arrange'){
    const factor=Number(await page.$eval('.trio-activity',e=>e.dataset.trioRound));
    for(let g=0;g<3;g++)for(let j=0;j<factor;j++)await act('[data-trio-group="'+g+'"]');
    await act('[data-trio-next="arrange"]');
    await page.waitForSelector('[data-trio-next="explain"]',{visible:true,timeout:20000});
    await act('[data-trio-next="explain"]');
    if(await page.$('[data-trio-next="compare"]'))await act('[data-trio-next="compare"]');
   }
   const expression=await page.$eval(prompt,e=>e.textContent.match(/(\d+) × (\d+)/).slice(1).map(Number));
   const answer=expression[0]*expression[1], prev=(await clips()).length;
   if(i===1){
    await act('[data-trio-answer="'+(answer+1)+'"]');
    assert.ok(await page.$('#view-trio .feedback-retry'));
    assert.equal(await page.$('.mm-celebration'),null,'El error no celebra');
    assert.equal((await clips()).length,prev);
   }
   await act('[data-trio-answer="'+answer+'"]');
   await page.waitForSelector('.mm-celebration[data-show]',{timeout:3000});
   shows.add(await page.$eval('.mm-celebration',e=>e.dataset.show));
   if(mute)assert.ok(await page.$('.mm-celebration-still'),'Movimiento reducido conserva confirmación estática');
   const label=await page.$eval(prompt,e=>e.textContent.trim());
   assert.ok(label); labels.add(label);
   if(!mute){
    await waitClips(prev+1);
    const started=await clips(); assert.equal(started.length,prev+1);
    const item=known.get(started.at(-1).src.split('/').at(-1));
    assert.ok(item,'Audio del catálogo autorizado preexistente');
    assert.equal(label,item[{'es-419':'texto_es_original','en-US':'en_US','pt-BR':'pt_BR'}[locale]]);
    if(i===0){
     await act(prompt); await waitClips(prev+2);
     assert.equal((await clips()).at(-1).src,started.at(-1).src,'Repetir no consume una variante');
    }
   }else assert.equal(await page.evaluate(()=>window.trioUxAudio.length),0);
   await act('[data-trio-answer-next]');
   assert.equal(await page.$('.mm-celebration'),null,'La celebración se retira al pasar a la siguiente pregunta');
  }
  assert.equal(labels.size,3,'Tres aciertos muestran tres mensajes distintos');
  assert.equal(shows.size,3,'Tres aciertos muestran tres animaciones distintas');
 });
}
