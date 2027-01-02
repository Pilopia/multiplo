import { RoundEngine } from './round-engine.js';
import { createPigOperation } from './pig-operation.js';
import { OptionalAudio } from './audio-service.js';
import { renderFrame } from './frame.js';

const copy = { es: { back: 'Volver después', continue: 'Continuar', scroll: 'Hay más contenido', pig: 'Cerdo con manzanas', apple: 'Manzana', check: 'Comprobar', retry: 'Prueba otra vez; puedes corregirlo.' }, en: { back: 'Come back later', continue: 'Continue', scroll: 'More content', pig: 'Pig with apples', apple: 'Apple', check: 'Check', retry: 'Try again; you can fix it.' }, pt: { back: 'Voltar depois', continue: 'Continuar', scroll: 'Há mais conteúdo', pig: 'Porco com maçãs', apple: 'Maçã', check: 'Conferir', retry: 'Tente novamente; você pode corrigir.' } };
export function bootstrapPilot(root, search = globalThis.location?.search || '') {
  const params = new URLSearchParams(search); const locale = params.get('lang') || 'es'; const audio = params.get('audio') !== 'off';
  const operation = createPigOperation(locale); const engine = new RoundEngine(operation, { audio: new OptionalAudio({ enabled: audio }) });
  globalThis.__pilotEngine = engine;
  document.documentElement.lang = operation.locale;
  renderFrame(root, { title: copy[operation.locale], operation, engine, onBack: () => root.querySelector('[data-phase]').dataset.returned = 'true', onContinue: () => engine.advance(), onSignal: (signal) => engine.signal(signal) });
  document.title = `${copy[operation.locale].pig} · 1 × 4`;
  return engine;
}
