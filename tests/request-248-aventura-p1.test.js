import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { AUTHORIZED_LOCALES, createI18nRuntime } from '../js/i18n-contract.js';

test('Request #248: el contrato de entrada tiene preparación y listo en los tres locales', () => {
  const source = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(source, /id="entry-readiness-status"[^>]*role="status"/);
  assert.match(source, /id="btn-start-game"[^>]*disabled/);
  assert.match(source, /id="btn-adventure-start"[^>]*disabled/);

  for (const locale of AUTHORIZED_LOCALES) {
    const runtime = createI18nRuntime({ preference: locale });
    assert.ok(runtime.t('home.entry.preparing'), `${locale} debe tener texto de preparación`);
    assert.ok(runtime.t('home.entry.ready'), `${locale} debe tener texto de listo`);
    assert.ok(runtime.t('adventure.start.action'), `${locale} debe tener nombre de entrada`);
    assert.ok(runtime.t('adventure.continue'), `${locale} debe tener Continuar`);
  }
});

test('Request #248: la bienvenida no queda atada a onComplete de narración', () => {
  const source = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(source, /void guide\.speakInstruction\(welcome\.text, \{ event: welcome\.event \}\)/);
  assert.doesNotMatch(source, /onComplete:\s*\(\)\s*=>\s*finishWelcome\(token\)/);
  assert.match(source, /welcomeTransitionInFlight/);
  assert.match(source, /entryIntentInFlight/);
});

test('Request #248: el smoke de staging sigue la entrada infantil aprobada', () => {
  const source = fs.readFileSync(new URL('./staging-smoke-e2e.test.js', import.meta.url), 'utf8');
  assert.match(source, /#btn-start-game/);
  assert.match(source, /#btn-welcome-continue/);
  assert.match(source, /#view-aventura\.view-active/);
  assert.doesNotMatch(source, /#levels-section|#btn-level-1|#btn-aprende-continue/);
});
