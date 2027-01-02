import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = file => fs.readFileSync(file, 'utf8');

test('Angular usa un contrato único de controles compartidos para el marco y los tres mundos', () => {
  const controls = read('frontend/src/app/shared/game-controls.component.ts');
  const shell = read('frontend/src/app/legacy-shell.html');
  const app = read('frontend/src/app/app.component.ts');
  const mount = read('frontend/src/app/shared-control-mount.service.ts');
  const bridge = read('js/angular-shared-controls.js');
  const worlds = [
    ['Manzana', read('js/mundo-manzana-early.js')],
    ['Ruedas', read('js/mundo-ruedas-ui.js')],
    ['Trío', read('js/mundo-trio-ui.js')],
  ];

  for (const selector of ['app-game-action', 'app-game-instruction', 'app-game-answer', 'app-game-audio', 'app-game-feedback', 'app-game-frame']) {
    assert.match(controls, new RegExp(`selector: '${selector}'`), `${selector} debe existir una sola vez en Angular`);
  }
  for (const input of ['@Input() label', '@Input() text', '@Input() value', '@Input() audioKey', '@Input() state']) {
    assert.match(controls, new RegExp(input.replace(/[()]/g, '\\$&')));
  }
  assert.match(app, /GameActionComponent/);
  assert.match(app, /GameAnswerComponent/);
  assert.match(app, /GameAudioComponent/);
  assert.match(app, /GameFeedbackComponent/);
  assert.match(app, /GameInstructionComponent/);
  assert.match(shell, /<app-game-frame>/);
  assert.equal((shell.match(/<app-game-action/g) || []).length, 4, 'portada y las tres entradas consumen el mismo botón Angular');
  for (const world of ['btn-world-apple', 'world-wheels-reveal', 'btn-world-trio']) {
    assert.match(shell, new RegExp(`<app-game-action[^>]+elementId="${world}"`));
  }
  for (const [name, source] of worlds) {
    assert.match(source, /angular-shared-controls\.js/, `${name} debe consumir el puerto de controles Angular`);
    assert.match(source, /sharedWorld\(/, `${name} debe registrar el marco compartido`);
  }
  const common = read('js/learning-moment.js');
  for (const helper of ['sharedAction', 'sharedAnswer', 'sharedFeedback']) assert.match(common, new RegExp(helper));
  assert.doesNotMatch(controls, /className/);
  assert.doesNotMatch(mount, /setInput\('className'/, 'el adaptador no puede inyectar clases arbitrarias en los componentes');
  assert.match(mount, /MutationObserver/, 'las vistas montadas dinámicamente deben observar su destrucción');
  assert.match(mount, /subscription\.unsubscribe/, 'las suscripciones de controles deben liberarse');
  assert.match(bridge, /document\.documentElement\.dataset\.angularCandidate === 'true'/, 'el candidato no puede usar el fallback DOM');
});
