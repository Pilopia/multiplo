import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  AUTHORIZED_LOCALES,
  CONTRACT_INVENTORY_KEYS,
  BASE_CATALOG,
  PT_BR_CATALOG,
  EN_US_CATALOG,
  createI18nRuntime
} from '../js/i18n-contract.js';
import { MESSAGE_INVENTORY, validateInventory } from '../js/i18n-inventory.js';
import { CELEBRATION_COPY, renderWardrobe } from '../js/wardrobe-celebration.js';
import { createAccessoryStore } from '../js/accessory-layer-composition.js';
import { createRewardStore } from '../js/achievements-rewards.js';
import { EDITORIAL_GLOSSARY_ES_419, REQUEST_74_VOICE_MATRIX } from '../js/editorial-contract.js';
import { FOLA_APPLICATION_IDS, FOLA_BASE_PATH } from '../js/fola-catalog.js';
import { FOLA_RUNTIME_TEXT } from '../js/fola-adventure-text.js';
import { identityErrorMessage, recoveryErrorMessage } from '../js/auth-feedback.js';

function createFakeDom() {
  function makeNode(tag) {
    return {
      tagName: String(tag).toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      value: '',
      type: '',
      hidden: false,
      disabled: false,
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
      replaceChildren(...nodes) {
        this.children = [...nodes];
      },
      querySelectorAll() {
        return [];
      }
    };
  }

  function collectText(node) {
    if (!node) return '';
    const own = [node.textContent || '', node.getAttribute?.('aria-label') || ''].join(' ');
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

const REQUIRED_REQ160_KEYS = [
  'home.logo.aria',
  'home.mascot.aria',
  'aprende.mascot.aria',
  'juego.mascot.aria',
  'fin.mascot.aria',
  'home.adults.entry',
  'home.levels.heading',
  'home.levels.grid.aria',
  'home.levels.title',
  'home.levels.available',
  'home.levels.locked',
  'home.levels.completed',
  'home.levels.inprogress',
  'home.levels.aria.available',
  'home.levels.aria.locked',
  'home.levels.aria.completed',
  'home.levels.aria.inprogress',
  'footer.aria',
  'footer.signature',
  'footer.note',
  'footer.attribution.developer',
  'footer.attribution.tagline',
  'footer.rights',
  'footer.credit.prefix',
  'footer.nav.aria',
  'footer.nav.support',
  'footer.nav.privacy',
  'footer.nav.terms',
  'adult.back',
  'adult.logout',
  'adult.logout.done',
  'adult.logout.localonly',
  'adult.google.login',
  'adult.child.login',
  'adult.child.recovery',
  'adult.child.username',
  'adult.child.password',
  'adult.child.submit',
  'adult.child.login.ready',
  'adult.recovery.token',
  'adult.recovery.password',
  'adult.recovery.submit',
  'adult.recovery.invalidpassword',
  'adult.recovery.ready',
  'adult.recovery.unavailable',
  'adult.recovery.locked',
  'adult.recovery.ratelimited',
  'adult.recovery.network',
  'adult.recovery.generic',
  'adult.profiles.aria',
  'adult.profiles.load',
  'adult.sync.heading',
  'adult.sync.status.off',
  'adult.sync.enable',
  'adult.sync.import',
  'adult.sync.status.enabled',
  'adult.sync.status.needconsent',
  'adult.sync.status.needprofile',
  'adult.sync.status.importing',
  'adult.sync.status.noauth',
  'adult.sync.status.ignored',
  'adult.sync.status.completed',
  'adult.sync.status.error',
  'adult.sync.status.errorstatus',
  'adult.language.heading',
  'wardrobe.accessory.glasses',
  'wardrobe.accessory.hat',
  'wardrobe.accessory.shoes',
  'wardrobe.accessory.cape',
  'wardrobe.accessory.outfit'
];

test('Request #160 F02: catálogo trilingüe e inventario cubren Inicio, niveles, ayuda, área adulta y vestuario', () => {
  for (const key of REQUIRED_REQ160_KEYS) {
    assert.ok(CONTRACT_INVENTORY_KEYS.includes(key), `Falta la clave trilingüe requerida: ${key}`);
  }
  const validation = validateInventory(MESSAGE_INVENTORY);
  assert.equal(validation.valid, true, JSON.stringify(validation.errors));

  for (const locale of AUTHORIZED_LOCALES) {
    const runtime = createI18nRuntime({
      catalogs: { 'es-419': BASE_CATALOG, 'pt-BR': PT_BR_CATALOG, 'en-US': EN_US_CATALOG },
      preference: locale
    });
    assert.equal(runtime.isEnabled(locale), true, `Locale ${locale} debe estar habilitado`);
    assert.ok(runtime.t('home.levels.heading'));
    assert.ok(runtime.t('adult.google.login'));
    assert.ok(runtime.t('wardrobe.accessory.glasses'));
    assert.doesNotMatch(runtime.t('wardrobe.title'), /Fola/i);
  }
});

test('Request #160 F02: cero menciones visibles o accesibles de Fola en catálogos, vestuario, respaldos y HTML', () => {
  for (const entry of [...BASE_CATALOG, ...PT_BR_CATALOG, ...EN_US_CATALOG]) {
    assert.doesNotMatch(entry.text, /\bFola\b/i, `Fola visible en catálogo i18n (${entry.locale}:${entry.key})`);
  }
  for (const [locale, copy] of Object.entries(CELEBRATION_COPY)) {
    assert.doesNotMatch(copy.wardrobe, /\bFola\b/i, `Fola visible en CELEBRATION_COPY (${locale})`);
  }
  for (const row of REQUEST_74_VOICE_MATRIX) {
    assert.doesNotMatch(row.text, /\bFola\b/i, `Fola visible en REQUEST_74_VOICE_MATRIX (${row.locale}:${row.event})`);
  }
  for (const key of ['adv_welcome_01', 'adv_reward_10', 'adv_reward_11', 'adv_reward_12', 'adv_reward_13', 'adv_reward_14']) {
    assert.doesNotMatch(FOLA_RUNTIME_TEXT[key] || '', /\bFola\b/i, `Fola visible en respaldo ${key}`);
  }
  const html = fs.readFileSync('index.html', 'utf8');
  assert.doesNotMatch(html, /\bFola\b/i, 'index.html no debe exponer Fola en texto visible o accesible');
});

test('Request #160 F02: auth-feedback resuelve errores de identidad y recuperación en es-419, pt-BR y en-US', () => {
  const ptRecovery = recoveryErrorMessage({ code: 'RECOVERY_UNAVAILABLE' }, { locale: 'pt-BR' });
  const enRecovery = recoveryErrorMessage({ code: 'RECOVERY_UNAVAILABLE' }, { locale: 'en-US' });
  assert.doesNotMatch(ptRecovery, /token de recuperación|Comprueba/i);
  assert.doesNotMatch(enRecovery, /token de recuperación|Comprueba/i);
  assert.match(ptRecovery, /token de recuperação/i);
  assert.match(enRecovery, /recovery token/i);

  for (const locale of AUTHORIZED_LOCALES) {
    for (const status of [401, 403, 423, 429, 0]) {
      const msg = identityErrorMessage({ status }, { locale });
      assert.ok(msg && msg.length > 5, `Mensaje vacío para status ${status} en ${locale}`);
    }
  }
});

test('Request #160 F02: vestuario localiza accesorios y título sin Fola conservando IDs y desbloqueos', () => {
  const previousDocument = globalThis.document;
  const fake = createFakeDom();
  globalThis.document = fake.document;
  try {
    const store = {
      read: () => ({ selectedAccessoryIds: ['accessory.glasses'] }),
      equip: () => ({ ok: true }),
      unequip: () => ({ ok: true })
    };
    const rewards = {
      accessories: {
        'accessory.glasses': { unlocked: true },
        'accessory.hat': { unlocked: true }
      }
    };

    const ptContainer = fake.document.createElement('div');
    renderWardrobe(ptContainer, { store, rewards, locale: 'pt-BR' });
    const ptText = fake.collectText(ptContainer);
    assert.doesNotMatch(ptText, /\bFola\b/i);
    assert.match(ptText, /Óculos/i);
    assert.match(ptText, /Chapéu/i);

    const enContainer = fake.document.createElement('div');
    renderWardrobe(enContainer, { store, rewards, locale: 'en-US' });
    const enText = fake.collectText(enContainer);
    assert.doesNotMatch(enText, /\bFola\b/i);
    assert.match(enText, /Glasses/i);
    assert.match(enText, /Hat/i);
  } finally {
    globalThis.document = previousDocument;
  }
});

test('Request #160 F02: equipar y quitar accesorio existente conserva IDs, desbloqueos e identificadores técnicos legados', () => {
  const backing = new Map();
  const storage = {
    getItem: (k) => (backing.has(k) ? backing.get(k) : null),
    setItem: (k, v) => backing.set(k, String(v)),
    removeItem: (k) => backing.delete(k)
  };
  const rewardStore = createRewardStore({ storage, namespace: 'guest' });
  const earned = rewardStore.process({ id: 'req160-unit-1', type: 'cycle.completed', confirmed: true, cycleId: 'c1' });
  assert.ok(earned.state.accessories['accessory.glasses']);

  const accessoryStore = createAccessoryStore({ storage, namespace: 'guest', rewardState: () => rewardStore.read() });
  const equipped = accessoryStore.equip('accessory.glasses');
  assert.equal(equipped.ok, true);
  assert.deepEqual(accessoryStore.read().selectedAccessoryIds, ['accessory.glasses']);

  const unequipped = accessoryStore.unequip('accessory.glasses');
  assert.equal(unequipped.ok, true);
  assert.deepEqual(accessoryStore.read().selectedAccessoryIds, []);
  assert.ok(rewardStore.read().accessories['accessory.glasses'], 'desbloqueo previo se conserva sin reset ni migración');

  // Identificadores técnicos legados intactos
  assert.equal(EDITORIAL_GLOSSARY_ES_419.mascotTechnicalId, 'Fola');
  assert.ok(Array.isArray(FOLA_APPLICATION_IDS) && FOLA_APPLICATION_IDS.length > 0);
  assert.match(FOLA_BASE_PATH, /fola/);

  // Cobertura completa de recoveryErrorMessage en los 3 locales
  for (const locale of AUTHORIZED_LOCALES) {
    assert.ok(recoveryErrorMessage({ code: 'RECOVERY_UNAVAILABLE' }, { locale }).length > 5);
    assert.ok(recoveryErrorMessage({ code: 'INVALID_PASSWORD' }, { locale }).length > 5);
    assert.ok(recoveryErrorMessage({ status: 423 }, { locale }).length > 5);
    assert.ok(recoveryErrorMessage({ status: 429 }, { locale }).length > 5);
    assert.ok(recoveryErrorMessage(new TypeError('Failed to fetch'), { locale }).length > 5);
    assert.ok(recoveryErrorMessage({ status: 500 }, { locale }).length > 5);
  }
});
