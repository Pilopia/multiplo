import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createReadStream, existsSync, statSync} from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';

const assets={'.js':'text/javascript','.json':'application/json','.html':'text/html; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml'};
const documentRoot=process.cwd();
function serve(req,res){
 const target=path.resolve(documentRoot,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
 if(!target.startsWith(documentRoot+'/')||!existsSync(target)||!statSync(target).isFile()){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',assets[path.extname(target)]??'application/octet-stream');
 createReadStream(target).pipe(res);
}
for(const [locale,width] of [['es-419',320],['en-US',360],['pt-BR',360]]){
 test('Mundo Ruedas: diez rondas y un dinosaurio · '+locale,{timeout:180000},async t=>{
  const srv=process.env.MULTIPLO_STAGING_URL?null:http.createServer(serve);
  if(srv)await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
  const base=process.env.MULTIPLO_STAGING_URL || 'http://127.0.0.1:'+srv.address().port;
  const browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
  t.after(async()=>{await browser.close();if(srv)await new Promise(resolve=>srv.close(resolve));});
  const page=await browser.newPage();
  await page.setViewport({width,height:780,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const explainRequests=[];
  const pathname=url=>new URL(url).pathname;
  page.on('response',r=>{if(r.url().includes('/wr_explain_'))explainRequests.push([pathname(r.url()),r.status()]);});
  page.on('requestfailed',r=>{if(r.url().includes('/wr_explain_'))explainRequests.push([pathname(r.url()),r.failure()?.errorText]);});
  await page.evaluateOnNewDocument(()=>{
    const play=HTMLMediaElement.prototype.play;window.wheelPlayed=[];window.wheelExplainEvents=[];
    HTMLMediaElement.prototype.play=function(){
      this.playbackRate=6;
      this.addEventListener('playing',()=>window.wheelPlayed.push(this.currentSrc||this.src),{once:true});
      const source=this.currentSrc||this.src;
      if(!source.includes('/wr_explain_'))return play.call(this);
      const clipPath=()=>new URL(this.currentSrc||source).pathname;
      window.wheelExplainEvents.push(['play',clipPath()]);
      for(const type of ['playing','pause','ended','error','waiting','stalled','canplay']){
        this.addEventListener(type,()=>{
          window.wheelExplainEvents.push([type,clipPath(),this.currentTime,this.error?.code]);
        },{once:true});
      }
      return play.call(this).catch(error=>{
        window.wheelExplainEvents.push(['rejected',clipPath(),error.name]);throw error;
      });
    };
  });
  const tap=async selector=>{
    await page.waitForSelector(selector,{visible:true,timeout:7000});
    await page.waitForFunction(sel=>{const e=document.querySelector(sel);return e&&!e.disabled;},{timeout:7000},selector);
    await page.$eval(selector,e=>e.scrollIntoView({block:'center',inline:'nearest'}));
    await page.tap(selector);
  };
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await tap('.language-flag[data-locale="'+locale+'"]');
  await tap('#btn-cover-play:not([disabled])');
  await page.evaluate(()=>{window.wheelFrame=[document.querySelector('.app-header'),document.querySelector('#app-view-card'),document.querySelector('.app-footer')];});
  await tap('#world-wheels-reveal:not([hidden])');
  const heard=(suffix)=>page.waitForFunction(suffix=>window.wheelPlayed.some(s=>s.endsWith(suffix)),{timeout:8500},suffix);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('multiplo_tabla1_coverage_v1_guest')||'{}').reviewCoveredFactors?.length===10),false,'Ruedas no depende de terminar Manzana');
  let first=true, wrongFinal=false, proofDone=false;
  const visited=new Set(), review=new Set(), final=new Set(), series=new Set(), compared=new Set();
  for(let i=0;i<320;i++){
    const ui=await page.evaluate(()=>{
      const d=document.querySelector('.wheel-screen');const q=s=>d.querySelector(s);
      const values=q('.wheel-series');
      return {phase:d.dataset.wheelPhase,orientation:d.dataset.wheelOrientation,factor:Number(d.dataset.wheelFactor),groups:d.querySelectorAll('[data-wheel-target]').length,
        expression:q('.wheel-equation')?.textContent,multi:[...d.querySelectorAll('.wheel-compare-panel .wheel-equation')].map(n=>n.textContent),
        progress:q('.wheel-progress')?.textContent,
        noLabels:!q('.wheel-head,.wheel-scene-name,.wheel-round')&&document.querySelector('#heading-ruedas').classList.contains('wheel-hidden-heading'),
        interactiveLabels:[...d.querySelectorAll('[data-wheel-target]')].map(n=>n.textContent.trim()),series:values&&[...values.children].map(s=>s.classList.contains('wheel-series-hole')?null:Number(s.textContent)),
        actualWidth:document.documentElement.scrollWidth,viewport:innerWidth,frame:window.wheelFrame.every(x=>x?.isConnected&&x.getClientRects().length)};
    });
    assert.deepEqual(errors,[]);
    assert.ok(ui.frame,'Se reutiliza el mismo marco');
    assert.ok(ui.actualWidth<=ui.viewport,'No hay contenido desbordado');
    const {phase,factor}=ui;
    visited.add(factor);
    if(phase==='build'){
      assert.equal(ui.noLabels,true,'La escena no tiene títulos ni contador de rondas');
      assert.ok(ui.interactiveLabels.every(s=>s===''),'Los objetivos son objetos de la escena, no botones con texto');
      await heard('/'+locale+'/wr_prompt_'+factor+'_'+Number(ui.orientation==='inverse')+'.mp3');
      if(first){
        await tap('[data-wheel-next="group"]');
        assert.ok(await page.$('.wheel-feedback'));
        await tap('[data-wheel-target="0"]');
        await tap('[data-wheel-exit]');
        await page.waitForSelector('#view-mapa.view-active');
        await tap('#world-wheels-reveal:not([hidden])');
        assert.equal(await page.$$eval('.wheel-scene-surface [data-placement=placed]',els=>els.length),1);
        await tap('[data-wheel-undo]');
        first=false;
      }
      const perGroup=2*factor/ui.groups;
      for(let group=0;group<ui.groups;group++){
        for(let p=0;p<perGroup;p++)await tap('[data-wheel-target="'+group+'"]');
        const counts=await page.evaluate(()=>JSON.parse(localStorage.getItem('multiplo:mundo-ruedas:v1')).counts);
        assert.deepEqual(counts.slice(0,group+1),Array(group+1).fill(perGroup),
          'Tocar los objetos debe llenar el grupo correcto, sin que Quitar tape el destino: '+locale+' · '+factor+' · '+ui.orientation);
      }
      if(ui.orientation==='direct'&&factor===8){
        await tap('[data-wheel-remove="1"]');
        assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('multiplo:mundo-ruedas:v1')).counts),[8,7]);
        await tap('[data-wheel-target="1"]');
      }
      if(factor===2)await heard('/ruedas_bici.wav');
      await page.evaluate(()=>{window.countAudioStart=window.wheelPlayed.length;});
      await tap('[data-wheel-next="group"]');
      if(ui.orientation==='direct'&&factor===6)await heard('/ruedas_tren.wav');
      if(ui.orientation==='direct'&&factor===8)await heard('/ruedas_aplauso.wav');
      if(ui.orientation==='direct'&&factor===9)await heard('/ruedas_camion.wav');
    } else if(phase==='count'){
      if(!ui.expression){
        assert.equal(await page.$('[data-wheel-next="count"]'),null,'No hay botón para empezar a contar');
        await page.waitForSelector('.wheel-equation',{visible:true,timeout:18000});
      }
      const opening='/'+locale+'/wr_explain_'+factor+'_'+Number(ui.orientation==='inverse')+'.mp3';
      try { await heard(opening); } catch (error) {
        const events=await page.evaluate(opening=>({
          phase:document.querySelector('.wheel-screen')?.dataset.wheelPhase,
          explanation:window.wheelExplainEvents.filter(event=>event[1].endsWith(opening)),
          lastPlayed:window.wheelPlayed.slice(-12).map(url=>new URL(url).pathname),
        }),opening);
        const requests=explainRequests.filter(request=>request[0].endsWith(opening));
        throw new Error('No se oyó la explicación '+locale+' · '+factor+' · '+ui.orientation+': '+JSON.stringify({opening,requests,...events}),{cause:error});
      }
      const clips=await page.evaluate(()=>window.wheelPlayed.slice(window.countAudioStart));
      const intro=clips.findIndex(s=>s.endsWith(opening)), startCount=clips.findIndex(s=>/numero_00[12]\.mp3$/.test(s));
      assert.ok(intro>=0&&startCount>intro,'La explicación audible precede los números');
      assert.ok(await page.$('.wheel-instruction[data-spoken-text="true"]'),'La explicación visible permite repetirla');
      assert.equal(await page.$$eval('.wheel-screen .is-lit',nodes=>nodes.length),factor===1&&ui.orientation==='direct'?1:2,'Se ilumina el par en la escena real');
      const actual=await page.$eval('.wheel-equation',n=>n.textContent);
      assert.equal(Number(actual.split('=').at(-1)),factor*2);
      await tap('[data-wheel-next="count"]');
    } else if(phase==='compare'){
      assert.notEqual(factor,2);
      await heard('/'+locale+'/wr_equal_'+factor+'.mp3');
      const narration=await page.$eval('.wheel-instruction',n=>n.textContent);
      assert.match(narration, /lo mismo que|the same as|o mesmo que/i);
      assert.equal(ui.multi.length,2);
      for(const line of ui.multi)assert.equal(Number(line.split('=').at(-1)),factor*2);
      compared.add(factor);
      await tap('[data-wheel-next="compare"]');
    } else if(phase==='review'||phase==='final'){
      if(ui.expression.includes('=')){await tap('[data-wheel-next="'+phase+'"]');continue;}
      const [a,b]=ui.expression.match(/\d+/g).map(Number);
      if(phase==='final'){
        assert.equal(a,2);final.add(b);
        if(!wrongFinal){
          await tap('[data-wheel-answer]:not([data-wheel-answer="'+(a*b)+'"])');
          assert.equal(await page.$eval('.wheel-progress',n=>n.textContent),ui.progress);
          wrongFinal=true;
        }
      }else{review.add(factor);}
      await tap('[data-wheel-answer="'+(a*b)+'"]');
    } else if(phase==='series'){
      const keypad=await page.$('[data-wheel-key]');
      if(!keypad){await tap('[data-wheel-next="series"]');continue;}
      const values=ui.series;
      const hole=values.indexOf(null), [a,b]=values.map((v,i)=>v===null?-1:i).filter(i=>i!==-1);
      const answer=values[a]+(hole-a)*(values[b]-values[a])/(b-a);
      await page.waitForFunction(()=>window.wheelPlayed.some(s=>s.endsWith('/adv_series_gap_instruction.mp3')),{timeout:7000});
      for(const d of String(answer))await tap('[data-wheel-key="'+d+'"]');
      series.add(factor);
      await tap('[data-wheel-next="series"]');
    } else if(phase==='finalIntro'){
      assert.ok(await page.$('.wheel-screen svg'));
      await page.waitForFunction(()=>window.wheelPlayed.some(s=>s.endsWith('/wr_final_intro.mp3')),{timeout:7000});
      await tap('[data-wheel-next="final-intro"]');
    } else if(phase==='done'){
      await heard('/ruedas_rugido.wav');
      assert.equal(await page.evaluate(()=>window.wheelPlayed.filter(s=>s.endsWith('/ruedas_rugido.wav')).length),1);
      assert.equal(await page.evaluate(()=>window.wheelPlayed.filter(s=>s.endsWith('/ruedas_bici.wav')).length),2);
      await tap('[data-wheel-next="map"]');
      await page.waitForSelector('#world-wheels-medal:not([hidden])',{visible:true});
      proofDone=true;break;
    } else assert.fail('Fase desconocida: '+JSON.stringify(ui));
  }
  assert.equal(proofDone,true);assert.equal(visited.size,10);assert.equal(review.size,10);assert.equal(compared.size,9);
  assert.deepEqual([...series],[3,4,5,6,7,8,9]);assert.equal(final.size,10);assert.equal(wrongFinal,true);
  assert.ok((await page.evaluate(()=>window.wheelPlayed)).some(s=>s.endsWith('/numero_020.mp3')));
 });
}
