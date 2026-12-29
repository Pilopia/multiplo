import test from 'node:test';
import assert from 'node:assert/strict';
import {createReadStream,existsSync,statSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';

const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav'};
test('Arrastre y voz táctil: mover, cancelar, desplazar, repetir y no recargar',{timeout:60000},async t=>{
 const server=http.createServer((req,res)=>{
  const f=path.resolve('.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!f.startsWith(process.cwd()+'/')||!existsSync(f)||!statSync(f).isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',mime[path.extname(f)]??'application/octet-stream');createReadStream(f).pipe(res);
 });
 const staging=process.env.MULTIPLO_STAGING_URL;
 if(!staging)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base=staging||'http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
 t.after(async()=>{await browser.close();if(!staging)await new Promise(ok=>server.close(ok));});
 const page=await browser.newPage();
 await page.setViewport({width:360,height:620,isMobile:true,hasTouch:true});
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await page.evaluateOnNewDocument(()=>{
   const play=HTMLMediaElement.prototype.play;
   window.narrations=[];
   HTMLMediaElement.prototype.play=function(){
     this.playbackRate=3;
     const event={src:this.src};this.addEventListener('playing',()=>window.narrations.push(event),{once:true});
     this.addEventListener('ended',()=>{event.ended=true;},{once:true});
     return play.call(this);
   };
 });
 await page.setRequestInterception(true);
 page.on('request',req=>req.url().startsWith(base)||req.url().startsWith('data:')||req.url().startsWith('blob:')?req.continue():req.abort());
 const cdp=await page.createCDPSession();
 const tap=async s=>{await page.waitForSelector(s,{visible:true,timeout:8000});await page.$eval(s,e=>e.scrollIntoView({block:'center',inline:'nearest'}));await page.tap(s);};
 const hear=async (file,count)=>page.waitForFunction((file,count)=>window.narrations.filter(x=>x.src.endsWith('/'+file)&&x.ended).length>=count,{timeout:9000},file,count);
 const coords=s=>page.$eval(s,e=>{const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];});
 const drag=async(from,to,kind='touchEnd',slow=false)=>{
  const send=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1],id:1}]:[]});
  await send('touchStart',from);
  for(let i=1;i<=8;i++){
   await send('touchMove',[from[0]+(to[0]-from[0])*i/8,from[1]+(to[1]-from[1])*i/8]);
   await page.evaluate(slow=>new Promise(resolve=>requestAnimationFrame(()=>slow?requestAnimationFrame(resolve):resolve())),slow);
  }
  await send(kind);
 };
 const unchanged=async origin=>{
   assert.equal(await page.evaluate(()=>performance.timeOrigin),origin,'No debe recargarse la página');
   assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).overscrollBehaviorY),'none');
   assert.equal(await page.$('.mm-drag-ghost'),null);
 };
 await page.goto(base,{waitUntil:'domcontentloaded'});
 const origin=await page.evaluate(()=>performance.timeOrigin);
 await tap('#btn-cover-play:not([disabled])');await tap('#btn-world-apple');
 await hear('mm_prompt_one.mp3',1);
 await tap('[data-action-add]');
 await tap('#mm-instruction[data-spoken-text]');await hear('mm_prompt_one.mp3',2);
 assert.equal(await page.$eval('.mm-action',e=>e.dataset.placed),'1','Repetir no altera la escena');await tap('#btn-adventure-next');await tap('#btn-adventure-next');
 // Answer the first quiz through the real UI; its placement state is not seeded.
 const correct=await page.evaluate(()=>[...document.querySelectorAll('#view-aventura button')].find(e=>e.textContent.trim()==='1'&&!e.disabled&&e.offsetWidth)?.id);
 if(correct)await tap('#'+correct);
 else {
   const options=await page.$$('#view-aventura button');
   for(const option of options)if(await option.evaluate(e=>e.textContent.trim()==='1'&&!e.disabled&&!!e.offsetWidth)){await option.tap();break;}
 }
 await tap('#btn-adventure-next');
 const apple='[data-mm-zone="pool0"] [data-mm-apple]';
 const basket='[data-mm-zone="a"] .mm-basket-control';
 await page.waitForSelector(apple,{visible:true});
 await page.$eval(apple,e=>e.scrollIntoView({block:'center',inline:'nearest'}));
 const a=await coords(apple), z=await coords(basket);
 await drag(a,z,'touchCancel');await unchanged(origin);
 assert.equal(await page.$('[data-mm-zone="a"] [data-mm-apple]'),null);
 await drag(a,z);
 await page.waitForSelector('[data-mm-zone="a"] [data-mm-apple]',{visible:true,timeout:2000});
 assert.ok(await page.$('[data-mm-zone="a"] [data-mm-apple]'),'Manzana se coloca con el dedo');
 await unchanged(origin);
 await page.focus('#btn-adventure-exit');await page.keyboard.press('Enter');
 await tap('#world-wheels-reveal');
 await page.waitForSelector('.wheel-source',{visible:true});
 await hear('wr_prompt_1_1.mp3',1);
 const source=await coords('.wheel-source'), destination=await coords('[data-wheel-target="0"]');
 await drag(source,[5,Math.max(100,destination[1])]);
 assert.equal(await page.$$eval('#view-ruedas [data-placement=placed]',nodes=>nodes.length),0);
 await unchanged(origin);
 await drag(source,destination);
 assert.equal(await page.$$eval('#view-ruedas [data-placement=placed]',nodes=>nodes.length),1,'Suelta exactamente una rueda');
 await unchanged(origin);
 await tap('#view-ruedas .wheel-instruction[data-spoken-text]');await hear('wr_prompt_1_1.mp3',2);
 const replayEvents=await page.evaluate(()=>window.narrations.filter(x=>x.src.endsWith('/wr_prompt_1_1.mp3')).length);
 assert.equal(replayEvents,2,'Un toque táctil no debe duplicar la locución');
 assert.equal(await page.$$eval('#view-ruedas [data-placement=placed]',nodes=>nodes.length),1,'Repetir conserva la rueda');
 // Use a viewport that must scroll and measure the actual scene, not a
 // particular browser's choice of window vs. body as scroll owner.
 await page.setViewport({width:360,height:440,isMobile:true,hasTouch:true});
 const top=await page.evaluate(async()=>{
   window.scrollTo(0,0);document.body.scrollTop=0;
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const y=Math.floor(innerHeight*.75);
   const x=Array.from({length:20},(_,i)=>16+12*i).find(x=>{
     const hit=document.elementFromPoint(x,y);
     if(!hit||hit.closest('button,a,input,[draggable=true]'))return false;
     for(let e=hit;e;e=e.parentElement){
       if(!/^(auto|manipulation)$|pan-y|pan-up/.test(getComputedStyle(e).touchAction))return false;
     }
     return true;
   });
   return {x,y,source:document.querySelector('.wheel-source').getBoundingClientRect().top,
     available:Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)-innerHeight};
 });
 assert.ok(top.available>=60, 'La pantalla debe tener contenido desplazable en esta prueba');
 assert.ok(Number.isFinite(top.x),'Zona libre para desplazar sin arrastrar piezas');
 await drag([top.x,top.y],[top.x,top.y-200],'touchEnd',true);
 await page.waitForFunction(y=>document.querySelector('.wheel-source').getBoundingClientRect().top < y-20,{timeout:5000},top.source);
 await page.evaluate(()=>{window.scrollTo(0,0);document.body.scrollTop=0;});
 await drag([14,120],[14,345]);
 await unchanged(origin);
 assert.equal(await page.$$eval('#view-ruedas [data-placement=placed]',nodes=>nodes.length),1,'El scroll no cambia el reparto');
});
