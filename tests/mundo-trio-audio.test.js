import test from 'node:test';
import assert from 'node:assert/strict';
import {trioNarration, trioNarrationBatch, TRIO_AUDIO_LOCALES} from '../js/mundo-trio-audio.js';
import {trioRoundPrompt, trioFinalPrompt} from '../js/mundo-trio-plan.js';
import {isWorldAudioFile, worldAudioPackFor, worldAudioRoot} from '../js/world-audio-packs.js';

test('Trío editorial batch contains exactly 90 distinct localized slots', () => {
  const batch=trioNarrationBatch();
  assert.equal(batch.length,90);
  assert.equal(new Set(batch.map(x=>x.locale+':'+x.audioId)).size,90);
  for(const locale of TRIO_AUDIO_LOCALES){
    const rows=batch.filter(x=>x.locale===locale);
    assert.equal(rows.length,30);
    for(let n=1;n<=10;n++) {
      assert.equal(trioNarration('arrange',n,locale).text,trioRoundPrompt(n,locale));
      assert.ok(rows.some(x=>x.audioId==='mt_explain_'+n));
      assert.equal(Boolean(trioNarration('compare',n,locale)),![1,3].includes(n));
    }
    assert.equal(rows.find(x=>x.audioId==='mt_final_intro').text,trioFinalPrompt(locale));
    for(const row of rows) {
      assert.equal(worldAudioRoot(worldAudioPackFor(row.audioId)),'assets/audio/mundo-trio');
      assert.ok(isWorldAudioFile('audio/mundo-trio/'+locale+'/'+row.audioId+'.mp3'));
      assert.ok(row.text.trim());
    }
  }
  assert.equal(trioNarration('compare',7,'es-419').text,'Tres por siete es lo mismo que siete por tres.');
  assert.equal(trioNarration('review',2),null);
});
