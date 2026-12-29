import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';
import {enterAppleWorld} from './world-map-entry-helpers.js';

test('one touch question, retry and successful Continue behavior in Manzana and Ruedas', {timeout:60000}, async t => {
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav'};
 const server=http.createServer((req,res)=>{
  const name=path.resolve('.'+new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html'));
  if(!name.startsWith(process.cwd()+'/')||!fs.existsSync(name)||!fs.statSync(name).isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',types[path.extname(name)]??'application/octet-stream');
  fs.createReadStream(name).pipe(res);
 });
 let browser;
 t.after(async()=>{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
 async function page(){
  const p=await browser.newPage();
  await p.setViewport({width:320,height:740,isMobile:true,hasTouch:true});
  await p.setRequestInterception(true);
  p.on('request',req=>req.url().startsWith(base+'/')||req.url().startsWith('data:')||req.url().startsWith('blob:')?req.continue():req.abort());
  await p.evaluateOnNewDocument(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('disabled by test'));});
  await p.goto(base,{waitUntil:'domcontentloaded'});
  return p;
 }
 async function tap(p,s){
  await p.waitForSelector(s,{visible:true,timeout:10000});
  await p.$eval(s,e=>e.scrollIntoView({block:'center',inline:'nearest'}));
  await p.tap(s);
 }
 async function question(p,{scope,answerData,expr,next,art}){
  const options=scope+' .learning-options .btn-option';
  const op=await p.$eval(scope+' '+expr,e=>e.textContent);
  const all=op.match(/\d+/g).map(Number);
  const answer=all[0]*all[1];
  assert.ok(await p.$(scope+' '+art),'visual available as question begins');
  const visibleNext=()=>p.evaluate(s=>Boolean(document.querySelector(s)?.getClientRects().length),next);
  assert.equal(await visibleNext(),false);
  const style=await p.$eval(options,e=>({blue:getComputedStyle(e).backgroundColor,shape:getComputedStyle(e).borderRadius,minimum:getComputedStyle(e).minHeight}));
  await tap(p,options+':not(['+answerData+'="'+answer+'"])');
  await p.waitForSelector(scope+' .learning-options button:not(:disabled)');
  await p.waitForSelector(scope+' .feedback-retry',{visible:true});
  assert.equal(await p.$eval(scope+' '+expr,e=>e.textContent),op);
  assert.equal(await visibleNext(),false);
  await tap(p,options+'['+answerData+'="'+answer+'"]');
  await p.waitForSelector(scope+' .feedback-success',{visible:true});
  assert.equal(await visibleNext(),true);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  return style;
 }
 const a=await page();await enterAppleWorld(a);
 await tap(a,'[data-action-add]');await tap(a,'#btn-adventure-next');await tap(a,'#btn-adventure-next');
 const apple=await question(a,{scope:'.mm-choice',answerData:'data-answer',expr:'.adventure-operation',next:'#btn-adventure-next',art:'.mm-choice-groups'});
 const w=await page();
 await tap(w,'.language-flag[data-locale="es-419"]');await tap(w,'#btn-cover-play:not([disabled])');await tap(w,'#world-wheels-reveal:not([hidden])');
 for(let side=0;side<2;side++){
  const targets=await w.$$('[data-wheel-target]');
  for(let k=0;k<targets.length;k++)for(let n=0;n<2/targets.length;n++)await tap(w,'[data-wheel-target="'+k+'"]');
  await tap(w,'[data-wheel-next="group"]');
  assert.equal(await w.$('[data-wheel-next="count"]'),null,'count gate is not open at start');
  await tap(w,'[data-wheel-next="count"]');
 }
 await tap(w,'[data-wheel-next="compare"]');
 assert.deepEqual(await question(w,{scope:'.wheel-screen',answerData:'data-wheel-answer',expr:'.wheel-equation',next:'[data-wheel-next="review"]',art:'.wheels-scene-art'}),apple);
});
