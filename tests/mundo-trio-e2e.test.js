import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createReadStream,existsSync,statSync} from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import {chromeExecutablePath} from './chrome-executable.js';

const MIME={'.js':'text/javascript','.json':'application/json','.html':'text/html; charset=utf-8',
 '.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml'};
function serve(req,res){
  const p=path.resolve(process.cwd(),'.'+new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html'));
  if(!p.startsWith(process.cwd()+'/')||!existsSync(p)||!statSync(p).isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',MIME[path.extname(p)]??'application/octet-stream');
  createReadStream(p).pipe(res);
}
for(const [locale,width,title,full] of [
  ['es-419',320,'Mundo Trío',true],['en-US',460,'Trio World',false],['pt-BR',360,'Mundo dos Trios',false],
]){
  test('Trío opens directly, counts and restores play · '+locale,{timeout:240000},async t=>{
    const validatePack=existsSync('assets/audio/mundo-trio/manifest.json');
    const validateEffects=existsSync('assets/audio/trio_caballos_corral.wav');
    const srv=process.env.TRIO_TEST_URL?null:http.createServer(serve);
    if(srv)await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
    const base=process.env.TRIO_TEST_URL||'http://127.0.0.1:'+srv.address().port;
    const browser=await puppeteer.launch({executablePath:chromeExecutablePath(),args:['--no-sandbox','--mute-audio']});
    t.after(async()=>{await browser.close();if(srv)await new Promise(resolve=>srv.close(resolve));});
    const page=await browser.newPage();
    await page.setViewport({width,height:760,isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.evaluateOnNewDocument(()=>{
      window.trioPlayed=JSON.parse(sessionStorage.getItem('trio-test-audio')||'[]');window.trioPlaying=new Set();const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        this.playbackRate=8;
        this.addEventListener('playing',()=>{window.trioPlayed.push(this.currentSrc||this.src);sessionStorage.setItem('trio-test-audio',JSON.stringify(window.trioPlayed));window.trioPlaying.add(this);},{once:true});
        for(const e of ['pause','ended','error'])this.addEventListener(e,()=>window.trioPlaying.delete(this),{once:true});
        return play.call(this);
      };
    });
    const tap=async selector=>{
      await page.waitForSelector(selector,{visible:true,timeout:20000});
      await page.$eval(selector,node=>node.scrollIntoView({block:'center',inline:'nearest'}));
      await page.tap(selector);
    };
    async function entry(){
      await page.goto(base,{waitUntil:'domcontentloaded'});
      await tap('.language-flag[data-locale="'+locale+'"]');
      await tap('#btn-cover-play:not([disabled])');
      assert.equal(await page.$eval('#btn-world-trio [data-trio-world-name]',n=>n.textContent),title);
      await tap('#btn-world-trio');
      await page.waitForSelector('#view-trio.view-active',{visible:true});
    }
    const current=()=>page.evaluate(()=>{
      const r=document.querySelector('.trio-activity');
      const q=r?.querySelector('[data-trio-prompt]')?.textContent.match(/(\d+) × (\d+)/);
      const qid=q?Number(q[1])*Number(q[2]):null;
      const series=r?.querySelector('.trio-series');
      return {phase:r?.dataset.trioPhase,n:Number(r?.dataset.trioRound),qid,
        series:series?[...series.children].map(s=>s.classList.contains('trio-gap')?null:Number(s.textContent)):null,
        horses:r?.querySelector('[data-horses="3"]')?r.querySelectorAll('[data-horses="3"]').length:0,
        horizontal:document.documentElement.scrollWidth>innerWidth};
    });
    const heard=name=>page.waitForFunction(n=>window.trioPlayed.some(x=>x.endsWith('/'+n+'.mp3')),{timeout:8000},name);
    const heardFx=(name,count=1)=>page.waitForFunction((n,c)=>window.trioPlayed.filter(x=>x.endsWith('/'+n+'.wav')).length>=c,{timeout:8000},name,count);
    const countFx=name=>page.evaluate(n=>window.trioPlayed.filter(x=>x.endsWith('/'+n+'.wav')).length,name);
    const persisted=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('multiplo:mundo-trio:v1')));
    await entry();
    assert.equal((await current()).phase,'arrange');
    if(validatePack)await heard('mt_prompt_1');
    assert.equal(await page.$('#world-trio-medal:not([hidden])'),null);
    await tap('[data-trio-next="arrange"]');
    assert.ok(await page.$('.trio-feedback'));
    await tap('[data-trio-group="0"]');
    await tap('[data-trio-remove="0"]');
    assert.deepEqual((await persisted()).counts,[0,0,0]);
    const seen=new Set(), scenes=new Set();let reloaded=false,chicks=0;
    for(let i=0;i<160;i++){
      const now=await current();
      assert.equal(now.horizontal,false);assert.deepEqual(errors,[]);
      if(now.phase==='arrange'){
        if(validatePack)await heard('mt_prompt_'+now.n);
        seen.add(now.n);
        scenes.add(await page.$eval('.trio-activity',n=>n.dataset.trioScene));
        for(let g=0;g<3;g++)for(let j=0;j<now.n;j++)await tap('[data-trio-group="'+g+'"]');
        assert.deepEqual((await persisted()).counts,[now.n,now.n,now.n]);
        await tap('[data-trio-next="arrange"]');
        continue;
      }
      if(now.phase==='explain'){
        await page.waitForSelector('[data-trio-next="explain"]',{visible:true,timeout:25000});
        assert.equal(await page.$eval('.trio-equation',n=>n.textContent),'3 × '+now.n+' = '+3*now.n);
        if(validatePack)await heard('mt_explain_'+now.n);
        if(validateEffects){
          const fx=({6:'trio_abejas',9:'trio_redoble',10:'trio_estampida'})[now.n];
          if(fx)assert.equal(await page.evaluate(([f,n])=>{const s=window.trioPlayed.findIndex(x=>x.endsWith('/'+f+'.wav'));const v=window.trioPlayed.findIndex(x=>x.endsWith('/mt_explain_'+n+'.mp3'));return s>=0&&s<v;},[fx,now.n]),true);
        }
        if(validatePack && now.n===1)assert.equal(await page.evaluate(()=>window.trioPlayed.findIndex(x=>x.endsWith('/mt_explain_1.mp3'))<window.trioPlayed.findIndex(x=>x.endsWith('/numero_001.mp3'))),true);
        if(now.n===1)for(const n of ['001','002','003'])await heard('numero_'+n);
        await tap('[data-trio-next="explain"]');
        continue;
      }
      if(now.phase==='compare'){
        if(validatePack)await heard('mt_equal_'+now.n);
        assert.equal(await page.$$eval('.trio-comparison [data-trio-layout]',nodes=>nodes.length),2);
        await tap('[data-trio-next="compare"]');continue;
      }
      if(now.phase==='question'||now.phase==='review'||now.phase==='stable'){
        assert.ok(now.qid!==null);
        if(now.phase==='question'&&now.n===1){
          await heard('pregunta_03x01');
          assert.ok(await page.$('[data-trio-prompt][data-spoken-text]'));
          const audible=await page.evaluate(()=>window.trioPlayed.filter(x=>x.endsWith('/pregunta_03x01.mp3')).length);
          await page.waitForFunction(()=>[...window.trioPlaying].every(x=>x.paused||x.ended),{timeout:12000});
          await tap('[data-trio-prompt]');
          await page.waitForFunction(n=>window.trioPlayed.filter(x=>x.endsWith('/pregunta_03x01.mp3')).length>n,{timeout:8000},audible);
          if(!full&&!validatePack)break;
        }
        if(now.phase==='stable'&&now.horses===1&&!reloaded){
          await entry(); reloaded=true;
          const restored=await current();
          assert.equal(restored.phase,'stable');assert.equal(restored.horses,1);assert.equal(restored.qid,now.qid);
          await tap('[data-trio-answer="'+(now.qid+1)+'"]');
          assert.equal((await current()).horses,1);
          if(validateEffects)assert.equal(await countFx('trio_caballos_corral'),1);
        }
        assert.equal(await page.$('[data-trio-answer-next]'),null);
        await tap('[data-trio-answer="'+now.qid+'"]');
        if(now.phase==='question'&&now.n===3){
          chicks+=await page.$$eval('.trio-chick',n=>n.length);
          if(validateEffects)await heardFx('trio_pollito');
        }
        if(validateEffects&&now.phase==='stable')await heardFx('trio_caballos_corral',now.horses+1);
        await tap('[data-trio-answer-next]');
        continue;
      }
      if(now.phase==='series'){
        const blank=now.series.indexOf(null),j=now.series.findIndex(x=>x!==null),k=now.series.findIndex((x,i)=>i>j&&x!==null);
        const step=(now.series[k]-now.series[j])/(k-j);
        for(const digit of String(now.series[j]+(blank-j)*step))await tap('[data-trio-key="'+digit+'"]');
        await tap('[data-trio-next="series"]');continue;
      }
      if(now.phase==='final-intro'){if(validatePack)await heard('mt_final_intro');await tap('[data-trio-next="final-intro"]');continue;}
      if(now.phase==='complete'){
        if(validatePack)await heard('mt_final_done');
        if(validateEffects){
          assert.equal(await countFx('trio_caballos_corral'),10);
          for(const name of ['trio_pollito','trio_abejas','trio_redoble','trio_estampida'])assert.equal(await countFx(name),1);
        }
        assert.equal(now.horses,10);await tap('[data-trio-map]');break;
      }
      assert.fail('Unexpected activity: '+JSON.stringify(now));
    }
    if(full||validatePack){
      assert.equal(seen.size,10);assert.equal(scenes.size,10);assert.equal(chicks,1);assert.equal(reloaded,true);
      await page.waitForSelector('#world-trio-medal:not([hidden])',{visible:true});
      assert.equal(await page.$('#world-apple-medal:not([hidden])'),null);
      assert.equal(await page.$('#world-wheels-medal:not([hidden])'),null);
    }
  });
}
