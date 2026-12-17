import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CONTRACT_INVENTORY_KEYS,
  BASE_CATALOG,
  PT_BR_CATALOG,
  EN_US_CATALOG,
  createI18nRuntime
} from '../js/i18n-contract.js';
import { createGroupingState, renderGroupingPractice } from '../js/agrupaciones.js';

function createFakeDom() {
  function makeNode(tag) {
    const node = {
      tagName: String(tag).toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      value: '',
      selected: false,
      disabled: false,
      tabIndex: 0,
      draggable: true,
      width: 0,
      height: 0,
      src: '',
      alt: '',
      children: [],
      attributes: new Map(),
      dataset: {},
      style: {},
      addEventListener() {},
      setAttribute(name, value) {
        this.attributes.set(name, String(value));
      },
      getAttribute(name) {
        return this.attributes.get(name) ?? null;
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
      append(...nodes) {
        this.children.push(...nodes);
      },
      closest() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      set innerHTML(html) {
        this._innerHTML = String(html);
        this.children = [];
      },
      get innerHTML() {
        return this._innerHTML || '';
      }
    };
    return node;
  }

  function collectText(node) {
    if (!node) return '';
    const own = [node.textContent || '', node._innerHTML || '', node.getAttribute?.('aria-label') || ''].join(' ');
    const childrenText = Array.isArray(node.children) ? node.children.map(collectText).join(' ') : '';
    return `${own} ${childrenText}`.trim();
  }

  return {
    document: {
      createElement: (tag) => makeNode(tag)
    },
    collectText
  };
}

test('Request #159 F01: catálogo trilingüe y UI infantil de Aventura cubren fases, familias, ayudas, abandono y cierre', () => {
  const requiredPrefixes = [
    'adventure.phase.warming',
    'adventure.phase.practice',
    'adventure.phase.closing',
    'adventure.welcome.returning.title',
    'adventure.exit.action',
    'adventure.exit.interrupted',
    'adventure.series.prompt.ascending',
    'adventure.patterns.prompt.rule',
    'adventure.repeatedsum.prompt.complete',
    'adventure.memory.heading',
    'adventure.grouping.target.build',
    'adventure.b10.grade.label',
    'adventure.challenge.help.action',
    'fin.heading.four',
    'fin.stars.count'
  ];
  for (const key of requiredPrefixes) {
    assert.ok(CONTRACT_INVENTORY_KEYS.includes(key), `Falta la clave trilingüe requerida: ${key}`);
  }
  for (const locale of ['es-419', 'pt-BR', 'en-US']) {
    const runtime = createI18nRuntime({
      catalogs: { 'es-419': BASE_CATALOG, 'pt-BR': PT_BR_CATALOG, 'en-US': EN_US_CATALOG },
      preference: locale
    });
    assert.equal(runtime.isEnabled(locale), true, `Locale ${locale} debe estar habilitado`);
    assert.ok(runtime.t('adventure.phase.warming'));
    assert.ok(runtime.t('adventure.exit.action'));
  }

  const previousDocument = globalThis.document;
  const fake = createFakeDom();
  globalThis.document = fake.document;
  try {
    const container = fake.document.createElement('div');
    const enRuntime = createI18nRuntime({ preference: 'en-US' });
    const state = createGroupingState({ a: 2, b: 3, variant: 'construir' });
    renderGroupingPractice(container, state, {
      t: (key, params, fallback) => enRuntime.t(key, params) || fallback
    });
    const rendered = fake.collectText(container);
    assert.doesNotMatch(rendered, /Construye 2 grupos de 3|Controles de agrupaciones|Elementos por grupo:/);
  } finally {
    globalThis.document = previousDocument;
  }

  const appSource = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(appSource, /const ADVENTURE_PHASE_LABELS = Object\.freeze\(\{\s*warming:\s*'Calentamiento'/);
  assert.match(appSource, /onLanguageChange:[\s\S]*renderAdventureView\(/);
});

test('Request #159 F01: ejemplos reales por familia, fases, ayudas, abandono y cierre en es-419, pt-BR y en-US', () => {
  const sampleParams = {
    'adventure.multiplication.prompt': { a: 3, b: 4 },
    'adventure.multiplication.correct': { answer: 12 },
    'adventure.support.hint.series': { step: 3 },
    'adventure.support.hint.patterns.step': { step: 5 },
    'adventure.support.hint.memory': { paircount: 3 },
    'adventure.support.alternative.text': { groups: 3, value: 4 },
    'adventure.support.alternative.series': { step: 3 },
    'adventure.support.alternative.patterns.step': { step: 5 },
    'adventure.support.alternative.memory': { paircount: 3 },
    'adventure.challenge.prompt': { objective: '3 × 4' },
    'adventure.b10.grade.label': { grade: 'visual' },
    'adventure.b10.hint.groups': { groups: 3, value: 4 },
    'adventure.b10.multiplication.product': { product: 12 },
    'adventure.b10.group.item': { index: 1, items: 4 },
    'adventure.b10.distractor.aria': { value: 12 },
    'adventure.b07.option.aria': { expression: '3 × 4' },
    'adventure.b07.feedback.correct': { expression: '3 × 4', a: 3, b: 4 },
    'adventure.support.alternative.aria.objective': { objective: '3 × 4' },
    'adventure.series.options.aria': { position: 2 },
    'adventure.series.option.aria': { value: 6 },
    'adventure.series.term.aria': { position: 1, term: 3 },
    'adventure.series.orderterm.aria': { term: 9, position: 1 },
    'adventure.series.move.left': { term: 9 },
    'adventure.series.move.right': { term: 9 },
    'adventure.patterns.option.rule': { value: '+3' },
    'adventure.patterns.option.term': { value: 9 },
    'adventure.patterns.correct.rule': { rule: '+3' },
    'adventure.patterns.correct.step': { step: 3 },
    'adventure.repeatedsum.prompt.build': { groups: 3 },
    'adventure.repeatedsum.build.target': { groups: 3, total: 12 },
    'adventure.repeatedsum.add': { value: 4 },
    'adventure.repeatedsum.retry.build': { groups: 3, value: 4 },
    'adventure.repeatedsum.correct': { explanation: '4 + 4 + 4 = 12' },
    'adventure.repeatedsum.explanation': { groups: 3, value: 4, sum: '4 + 4 + 4', total: 12 },
    'adventure.grouping.target.redistribute': { total: 12, groups: 3, size: 4 },
    'adventure.grouping.target.complete': { groups: 3, size: 4 },
    'adventure.grouping.target.build': { groups: 3, size: 4 },
    'adventure.grouping.selected': { index: 1 },
    'adventure.grouping.group.label': { index: 1 },
    'adventure.grouping.transfer.option': { index: 2 },
    'adventure.grouping.orientation': { rows: 3, columns: 4 },
    'adventure.grouping.group.aria': { index: 1, count: 4 },
    'adventure.grouping.apple.aria': { item: 1, group: 1 },
    'adventure.grouping.correct': { product: 12 },
    'adventure.memory.heading': { relation: 'grupo-suma', grade: 'visual', paircount: 3 },
    'adventure.memory.card.hiddenaria': { position: 1 },
    'adventure.memory.card.revealedaria': { text: '3 × 4' },
    'adventure.memory.pairfound': { remaining: 2 },
    'adventure.memory.pending': { paircount: 3 },
    'fin.stars.count': { stars: 4 },
    'fin.score.text': { stars: 4 },
    'fin.domain.summary': { current: 2, target: 3 },
    'fin.domain.pending': { count: 2 },
    'fin.factors.missing': { factors: '6, 7' },
    'fin.unlock.level': { level: 2 },
    'fin.next.aria': { table: 2 }
  };

  for (const locale of ['es-419', 'pt-BR', 'en-US']) {
    const runtime = createI18nRuntime({ preference: locale });
    for (const [key, params] of Object.entries(sampleParams)) {
      const text = runtime.t(key, params);
      assert.ok(text && text.length > 0, `${locale} ${key} debe resolver texto`);
      assert.doesNotMatch(text, /\{[a-z]+\}/, `${locale} ${key} no debe dejar placeholders sin interpolar`);
    }
    assert.notEqual(runtime.t('adventure.phase.warming'), '');
    assert.notEqual(runtime.t('adventure.phase.practice'), '');
    assert.notEqual(runtime.t('adventure.phase.closing'), '');
    assert.notEqual(runtime.t('adventure.exit.interrupted'), '');
    assert.notEqual(runtime.t('fin.heading.four'), '');
  }

  const enRuntime = createI18nRuntime({ preference: 'en-US' });
  const ptRuntime = createI18nRuntime({ preference: 'pt-BR' });
  assert.equal(enRuntime.t('adventure.phase.warming'), 'Warm-up');
  assert.equal(ptRuntime.t('adventure.phase.warming'), 'Aquecimento');
  assert.equal(enRuntime.t('adventure.exit.action'), 'Come back later');
  assert.equal(ptRuntime.t('adventure.exit.action'), 'Voltar depois');
});

test('Request #159 F01: renderGroupingPractice localiza en los tres locales y conserva fallback sin runtime', () => {
  const previousDocument = globalThis.document;
  const fake = createFakeDom();
  globalThis.document = fake.document;
  try {
    const state = createGroupingState({ a: 2, b: 3, variant: 'redistribuir' });

    const esContainer = fake.document.createElement('div');
    renderGroupingPractice(esContainer, state);
    const esText = fake.collectText(esContainer);
    assert.match(esText, /Redistribuye 6 elementos en 2 grupos iguales de 3\./);
    assert.match(esText, /Trasladar manzana/);

    const ptRuntime = createI18nRuntime({ preference: 'pt-BR' });
    const ptContainer = fake.document.createElement('div');
    renderGroupingPractice(ptContainer, state, {
      t: (key, params, fallback) => ptRuntime.t(key, params) || fallback
    });
    const ptText = fake.collectText(ptContainer);
    assert.match(ptText, /Redistribua 6 elementos em 2 grupos iguais de 3\./);
    assert.match(ptText, /Mover maçã/);

    const enRuntime = createI18nRuntime({ preference: 'en-US' });
    const enContainer = fake.document.createElement('div');
    renderGroupingPractice(enContainer, state, {
      t: (key, params, fallback) => enRuntime.t(key, params) || fallback
    });
    const enText = fake.collectText(enContainer);
    assert.match(enText, /Redistribute 6 items into 2 equal groups of 3\./);
    assert.match(enText, /Move apple/);
    assert.match(enText, /Items per group:/);
  } finally {
    globalThis.document = previousDocument;
  }
});
