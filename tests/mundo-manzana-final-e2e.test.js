import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { enterAppleWorld, selectGameLanguage } from './world-map-entry-helpers.js';

const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg','.json':'application/json','.wav':'audio/wav'};
const server = () => http.createServer((req,res) => {
  const p=path.resolve('.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if (!p.startsWith(process.cwd()+'/') || !fs.existsSync(p) || !fs.statSync(p).isFile()) return res.writeHead(404).end();
  res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');
  fs.createReadStream(p).pipe(res);
});
const topics = new Map([
  ['compareTwo',[['pool0','a','b'],['pool1','c','c']]],['threeOfOne',[['pool0','a','b','c']]],
  ['oneOfThree',[['pool0','a','a','a']]], ['feedPig',[['pool0','a','a','a','a']]],
  ['feedHorses',[['pool0','a','b','c','d']]],['serveSix',[['pool0',...Array(6).fill('a')]]],
  ...Object.entries({serveEach:6,crowEach:7,millEach:8,loadCarts:9,giftEach:10}).map(([k,n])=>[k,[['pool0',...'abcdefghij'.slice(0,n)]]])
]);
const next='#btn-adventure-next';
for (const [locale,width] of [['es-419',320],['en-US',360],['pt-BR',360]]) {
test('Mundo Manzana completo '+locale+' '+width, {timeout:420000}, async t => {
  const srv=process.env.MULTIPLO_STAGING_URL ? null : server();
  if(srv) await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const base=process.env.MULTIPLO_STAGING_URL || 'http://127.0.0.1:'+srv.address().port;
  const browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
  const page=await browser.newPage();
  t.after(async()=>{await browser.close(); if(srv) await new Promise(r=>srv.close(r));});
  await page.setViewport({width,height:780,isMobile:true,hasTouch:true});
  const pageErrors=[];
  page.on('pageerror',e=>{pageErrors.push(e.stack||e.message);t.diagnostic(e.stack||e.message);});
  await page.evaluateOnNewDocument((rate)=>{
    const play=HTMLMediaElement.prototype.play;
    window.played=[];
    HTMLMediaElement.prototype.play=function(){this.playbackRate=rate;this.addEventListener('playing',()=>window.played.push(this.currentSrc||this.src),{once:true});return play.call(this)};
  }, Number(process.env.MANZANA_TEST_PLAYBACK_RATE)||1);
  const tap=async selector=>{
    await page.waitForSelector(selector,{visible:true,timeout:5000});
    await page.$eval(selector, el=>el.scrollIntoView({block:'center',inline:'nearest'}));
    await page.tap(selector);
  };
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await selectGameLanguage(page,locale);
  if(process.env.MANZANA_FINAL_ONLY==='1') await page.evaluate(()=>{
    localStorage.setItem('multiplo_tabla1_coverage_v1_guest',JSON.stringify({version:1,stage:'learning',learningFactor:10,learningStep:'action',learnedFactors:[1,2,3,4,5,6,7,8,9],introCompleted:true,commuteCompleted:true}));
  });
  await page.evaluate(()=>{
    window.frameNodes=[document.querySelector('.app-header'),document.querySelector('#app-view-card'),document.querySelector('.app-footer')];
  });
  await enterAppleWorld(page);
  const seen=new Set(),reviews=new Map();let retry=false, resumed=false, firstCelebrationChecked=false, seriesVoiceChecked=false, seriesPlaybackCount=0;
  for(let i=0;i<140;i++){
    const ui=await page.evaluate(()=>{
      const q=(s)=>document.querySelector(s);
      const action=q('.mm-action'),quest=q('.mm-quest'),lesson=q('.mm-explain'),choice=q('.mm-choice'),series=q('.mm-series');
      return {fin:!!q('#view-fin.view-active'),map:!!q('#view-mapa.view-active'),kind:lesson?'lesson':quest?'quest':action?'action':choice?'choice':series?'series':'unknown',
        factor:Number((action??quest)?.dataset.factor??quest?.dataset.mmQuest),layout:action?.dataset.basketLayout,
        expr:choice?.querySelector('.adventure-operation')?.textContent, review:choice?.dataset.reviewAfter,
        prefix:series?.dataset.afterFactor,done:!!series?.dataset.celebration,
        series:series&&[...series.querySelector('.mm-series-line').children].map(e=>e.classList.contains('mm-series-gap')?null:Number(e.textContent)),
        frame:window.frameNodes.every(el=>el?.isConnected&&el.getClientRects().length>0)&&document.querySelectorAll('#app-view-card').length===1,
        wide:document.documentElement.scrollWidth>window.innerWidth,
        sound:!!q('.tabla1-sound-pill,#btn-sound-toggle:not([hidden])'),
        };
    });
    t.diagnostic(JSON.stringify({i,kind:ui.kind,factor:ui.factor,layout:ui.layout,expr:ui.expr,review:ui.review,prefix:ui.prefix}));
    assert.deepEqual(pageErrors,[],'La app no puede fallar al cambiar de escena');
    assert.equal(ui.frame,true,'Encabezado, tarjeta y pie deben permanecer montados y visibles');
    assert.equal(ui.map,false,'No hay mapa antes de terminar');
    assert.equal(ui.wide,false,'No hay desborde horizontal');
    if(ui.fin)break;
    const heard = (suffix) => page.waitForFunction(
      suffix=>window.played.some(src=>src.endsWith(suffix)),{timeout:10500},suffix);
    if(ui.kind==='lesson'){
      const lessonAudio = await page.$eval('.mm-explain', el=>el.dataset.lessonAudio);
      assert.ok(lessonAudio);
      await heard('/'+locale+'/'+lessonAudio+'.mp3');
      if(await page.$('.mm-explain[data-expression="2x1"]')) {
        await page.waitForFunction(() => window.played.some(src=>src.includes('/mundo-manzana/')&&src.endsWith('/mm_explaintwoone.mp3')), {timeout:7000});
        await page.waitForFunction(() => document.querySelector('.mm-explain [data-mm-count-target].mm-count-active'), {timeout:8500});
      }
      await page.waitForSelector(next,{visible:true,timeout:30000});
      await tap(next);continue;
    }
    if(ui.kind==='action'){
      const key = ui.layout === 'compareTwo' ? 'two' : ui.layout?.toLowerCase() || 'one';
      await heard('/'+locale+'/mm_prompt_'+key+'.mp3');
      if(!ui.layout) {await tap('[data-action-add]');await tap(next);await tap(next);continue;}
      if(ui.layout==='crossFive'||ui.layout==='crossEach'){
        for(const zone of ui.layout==='crossFive'?Array(5).fill('a'):'abcde'){
          await tap('[data-mm-zone="pool0"] [data-mm-apple]');
          await tap('[data-mm-load]');
          if(ui.layout==='crossEach')await tap('[data-mm-zone="'+zone+'"] .mm-basket-control');
          await tap('[data-mm-fire]:not([disabled])');
          await heard('/rio.wav');
          await heard('/manzana_vuelo.wav');
          await heard('/manzana_caida.wav');
        }
      } else {
        assert.ok(topics.has(ui.layout),ui.layout);
        for(const [pool,...targets] of topics.get(ui.layout)) {
          for(const target of targets){
            await tap('[data-mm-zone="'+pool+'"] [data-mm-apple]');
            await tap('[data-mm-zone="'+target+'"] .mm-basket-control');
          }
        }
      }
      if(ui.layout === 'feedPig') await heard('/cerdo.wav');
      if(ui.layout === 'feedHorses') await heard('/caballo.wav');
      await tap(next);continue;
    }
    if(ui.kind==='quest'){
      await heard('/'+locale+'/mm_prompt_quest'+ui.factor+'.mp3');
      if(ui.factor===7) await heard('/cuervo.wav');
      if(ui.factor===8) await heard('/rio.wav');
      let picks=[];
      if(ui.factor===7)picks=[0,0,2,2,3,3,4,4,5,5,7,7,8,8];
      if(ui.factor===8)picks=Array(8).fill('send');
      if(ui.factor===9)picks=[0,1,2,3];
      if(ui.factor===10)picks=[2,3];
      assert.ok(picks.length,'Juego reconocido '+JSON.stringify(ui));
      for(const key of picks)await tap('[data-mm-quest-control="'+key+'"]:not([disabled])');
      await tap(next);continue;
    }
    if(ui.kind==='choice'){
      const match=ui.expr.match(/^(\d+) × (\d+)/);
      assert.ok(match,ui.expr);const a=Number(match[1]),b=Number(match[2]);
      if(ui.review==='7'&&!resumed){
        await tap('#btn-adventure-exit');
        await page.waitForSelector('#view-mapa.view-active',{visible:true});
        await page.reload({waitUntil:'domcontentloaded'});
        seriesPlaybackCount=0; // Playback events belong to this document, not the saved game.
        await page.evaluate(()=>{window.frameNodes=[document.querySelector('.app-header'),document.querySelector('#app-view-card'),document.querySelector('.app-footer')];});
        await enterAppleWorld(page);
        assert.equal(await page.$eval('.mm-choice .adventure-operation',el=>el.textContent),ui.expr);
        assert.equal(await page.$eval('html',el=>el.lang),locale==='es-419'?'es':locale);
        resumed=true;
      }
      if(!ui.review)seen.add(a+'x'+b);
      else reviews.set(ui.review,[...(reviews.get(ui.review)||[]),a+'x'+b]);
      const successClips=await page.evaluate(() => window.played.filter(src=>/(?:mm_|evento_)acierto/.test(src)).length);
      const retryNow = Boolean(ui.review&&!retry);
      if(retryNow){
        await tap('.mm-choice [data-answer]:not([data-answer="'+a*b+'"])');
        await page.waitForSelector('.mm-choice .feedback-retry');
        await page.waitForFunction(() => window.played.some(src=>/\/(mm_retry|adv_retry_01)\.mp3$/.test(src)), {timeout:7000});
        retry=true;
      }
      await tap('.mm-choice [data-answer="'+a*b+'"]:not([disabled])');
      if(retryNow) await page.waitForFunction((min) => window.played.filter(src=>/(?:mm_|evento_)acierto/.test(src)).length>min, {timeout:7000}, successClips);
      if(locale==='es-419' && !firstCelebrationChecked) {
        await page.waitForFunction(() => window.played.some(src=>src.endsWith('/es-419/evento_acierto_01.mp3')), {timeout:7000});
        firstCelebrationChecked=true;
      }
      await page.waitForSelector('.mm-choice .feedback-success');
      await tap(next);
      if (!ui.review && a===1 && b===5) {
        // The next exercise has the same answer in a new DOM. A mobile
        // compatibility click from Continue must not choose it for the child.
        await page.waitForFunction(() =>
          document.querySelector('.mm-choice .adventure-operation')?.textContent.startsWith('5 × 1'),
          {timeout:5000});
        assert.equal(await page.$eval('.mm-choice .adventure-operation',el=>el.textContent),'5 × 1');
        const nextAnswer = '.mm-choice [data-answer="5"]:not([disabled])';
        await page.$eval(nextAnswer, el => el.dispatchEvent(new MouseEvent('click', {
          bubbles:true,cancelable:true,detail:1
        })));
        assert.equal(await page.$eval('.mm-choice .adventure-operation',el=>el.textContent),'5 × 1');
        assert.ok(await page.$(nextAnswer),'La inversa espera un toque nuevo del niño');
      }
      continue;
    }
    if(ui.kind==='series'){
      assert.notEqual(ui.prefix,'10','El regalo final sustituye la última serie');
      if(!ui.done){
        const k=ui.series.indexOf(null), a=ui.series.findIndex(x=>x!==null), b=ui.series.findIndex((x,i)=>i>a&&x!==null);
        const clip=ui.series[b]<ui.series[a]?'adv_series_descending_instruction':'adv_series_ascending_instruction';
        const playedSeries = await page.evaluate(() => window.played.filter(src=>/\/adv_series_(?:ascending|descending)_instruction\.mp3$/.test(src)).length);
        const expectedSeriesIndex = ++seriesPlaybackCount;
        if(playedSeries<expectedSeriesIndex) await page.waitForFunction(n=>window.played.filter(src=>/\/adv_series_(?:ascending|descending)_instruction\.mp3$/.test(src)).length>=n,{timeout:7000},expectedSeriesIndex);
        assert.ok(await page.evaluate(c=>window.played.filter(src=>/\/adv_series_(?:ascending|descending)_instruction\.mp3$/.test(src)).at(-1)?.endsWith('/'+c+'.mp3'),clip));
        const answer=String(ui.series[a]+(k-a)*(ui.series[b]-ui.series[a])/(b-a));
        assert.equal(await page.$$eval('.mm-series-digit-slot',el=>el.length),answer.length);
        for(const d of answer)await tap('[data-mm-digit="'+d+'"]');
        const seriesClip = locale==='es-419' ? 'mm_advanced' : 'evento_acierto_05';
        const before = seriesVoiceChecked ? 0 : await page.evaluate(clip=>window.played.filter(src=>src.endsWith('/'+clip+'.mp3')).length,seriesClip);
        await tap(next);
        if(!seriesVoiceChecked){
          await page.waitForFunction(({clip,before})=>window.played.filter(src=>src.endsWith('/'+clip+'.mp3')).length>before,{timeout:7000},{clip:seriesClip,before});
          seriesVoiceChecked=true;
        }
      }
      await tap(next);continue;
    }
    assert.fail('Escena no reconocida '+JSON.stringify(ui));
  }
  await page.waitForSelector('#view-fin.view-active',{visible:true,timeout:5000});
  if(process.env.MANZANA_FINAL_ONLY!=='1'){
    for(let i=1;i<=10;i++)assert.ok(seen.has('1x'+i));
    for(let i=2;i<=10;i++)assert.ok(seen.has(i+'x1'));
    for(const i of ['5','6','7','8','9'])assert.equal(new Set(reviews.get(i)).size,5);
  }
  assert.equal(new Set(reviews.get('10')).size,10);
  await page.waitForFunction(clip=>window.played.some(src=>src.endsWith('/'+clip+'.mp3')),{timeout:7000},locale==='es-419'?'mm_questworlddone':'adv_cooldown_04');
  await tap('#btn-fin-home');
  await page.waitForSelector('#world-apple-medal:not([hidden])',{visible:true});
  await page.waitForSelector('#world-wheels-reveal:not([hidden])',{visible:true});
  assert.ok((await page.evaluate(()=>window.played)).every(src=>!src.includes('/audio/fola/')));
});
}
