import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createReadStream, existsSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';

const key='multiplo:mundo-ruedas:v1';
const root=fileURLToPath(new URL('../',import.meta.url));
const mime={'.js':'text/javascript','.json':'application/json','.html':'text/html; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml'};

test('Ruedas móvil: sacar el pan de la caja elegida y completar sin perder la partida',{timeout:60000},async t=>{
 const server=process.env.MULTIPLO_STAGING_URL?null:http.createServer((req,res)=>{
  const target=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!target.startsWith(root)||!existsSync(target)||!statSync(target).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[path.extname(target)]??'application/octet-stream');
  createReadStream(target).pipe(res);
 });
 if(server)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=process.env.MULTIPLO_STAGING_URL||'http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
 t.after(async()=>{await browser.close();if(server)await new Promise(resolve=>server.close(resolve));});
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewport({width:360,height:780,isMobile:true,hasTouch:true});
 await page.goto(url,{waitUntil:'domcontentloaded'});
 async function tap(selector){
  await page.waitForSelector(selector,{visible:true,timeout:5000});
  await page.$eval(selector,e=>e.scrollIntoView({block:'center',inline:'nearest'}));
  await page.tap(selector);
 }
 const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({version:1,factor:4,phase:'build',part:1,counts:[],count:0,index:0,answer:'',solved:false,feedback:'',seed:11})),key);
 await tap('#btn-cover-play:not([disabled])');
 await tap('#world-wheels-reveal:not([hidden])');
 await page.waitForSelector('[data-wheel-phase="build"][data-wheel-factor="4"][data-wheel-orientation="inverse"]',{visible:true});
 assert.equal(await page.$$eval('[data-wheel-target]',nodes=>nodes.length),4);
 for(const group of [0,0,0,1,1,2,3,3]) await tap('[data-wheel-target="'+group+'"]');
 assert.deepEqual((await read()).counts,[3,2,1,2]);
 await tap('[data-wheel-next="group"]');
 await page.waitForSelector('.wheel-feedback',{visible:true});
 await tap('[data-wheel-remove="0"]');
 assert.deepEqual((await read()).counts,[2,2,1,2],'Quitar un pan de la primera caja no modifica otras cajas');
 assert.equal(await page.$eval('[data-wheel-exit]',node=>node.tagName),'A');
 await tap('[data-wheel-target="2"]');
 await tap('[data-wheel-next="group"]');
 await page.waitForSelector('[data-wheel-phase="count"]',{visible:true});
 assert.deepEqual((await read()).counts,[2,2,2,2]);
 assert.deepEqual(errors,[]);
});
