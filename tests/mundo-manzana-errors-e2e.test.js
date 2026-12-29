import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';
import {enterAppleWorld} from './world-map-entry-helpers.js';

test('Manzana: equivocarse, soltar fuera y corregir sin perder piezas', {timeout:60000}, async t=>{
 const staging=process.env.MULTIPLO_STAGING_URL;
 const server=staging?null:http.createServer((req,res)=>{
  const file=path.resolve('.'+new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html'));
  const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav'};
  if(!file.startsWith(process.cwd()+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',mime[path.extname(file)]??'application/octet-stream');
  fs.createReadStream(file).pipe(res);
 });
 let browser;
 t.after(async()=>{await browser?.close();if(server?.listening)await new Promise(r=>server.close(r));});
 if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=(staging||'http://127.0.0.1:'+server.address().port).replace(/\/$/,'');
 browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.setViewport({width:360,height:740,isMobile:true,hasTouch:true});
 await page.setRequestInterception(true);
 page.on('request',req=>req.url().startsWith(base+'/')||req.url().startsWith('data:')||req.url().startsWith('blob:')?req.continue():req.abort());
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 await enterAppleWorld(page);
 async function tap(s){
  await page.waitForSelector(s,{visible:true,timeout:7000});
  await page.$eval(s,e=>e.scrollIntoView({block:'center'}));
  await page.tap(s);
 }
 const next='#btn-adventure-next';
 const move=async(id,zone)=>{await tap('[data-mm-apple="'+id+'"]');await tap('[data-mm-zone="'+zone+'"] .mm-basket-control');};
 const contents=()=>page.evaluate(()=>['a','b','c'].map(z=>document.querySelectorAll('[data-mm-zone="'+z+'"] [data-mm-apple]').length));

 await tap('[data-action-add]');await tap(next);await tap(next);
 await tap('.mm-choice [data-answer]:not([data-answer="1"])');
 await page.waitForSelector('.mm-choice .feedback-retry');
 await tap('.mm-choice [data-answer="1"]');await tap(next);
 await page.waitForSelector('.mm-action[data-factor="2"]');
 const source='[data-mm-apple="0"]';
 await page.$eval(source,e=>e.scrollIntoView({block:'center'}));
 const start=await page.$eval(source,e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
 const cdp=await page.createCDPSession();
 const origin=await page.evaluate(()=>performance.timeOrigin);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:4,y:start.y}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.deepEqual(await contents(),[0,0,0]);
 assert.equal(await page.evaluate(()=>performance.timeOrigin),origin);
 assert.equal(await page.$('.mm-drag-ghost'),null);

 await move(0,'a');await move(1,'a');await move(5,'c');
 assert.deepEqual(await contents(),[2,0,1]);
 await tap(next);await page.waitForSelector('.mm-action .feedback-retry');
 assert.deepEqual(await contents(),[2,0,1]);
 await move(1,'b');await move(6,'c');
 assert.deepEqual(await contents(),[1,1,2]);
 await tap(next);await page.waitForSelector('.mm-explain[data-expression="2x1"]');
 assert.deepEqual(errors,[]);
});
