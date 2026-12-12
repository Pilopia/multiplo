import test from 'node:test';
import assert from 'node:assert/strict';
import { REQUEST_74_EVENT_INVENTORY, REQUEST_74_MAPPING_EXTENSION, REQUEST_74_VOICE_MATRIX, validateRequest74VoiceMapping } from '../js/editorial-contract.js';
import { REQUEST_74_EDITORIAL_FIXTURE } from './fixtures/request-74-editorial.js';

test('Request #74: matriz editorial cubre eventos reales y separa audio de TSV', () => {
  assert.equal(REQUEST_74_MAPPING_EXTENSION.implemented, true);
  assert.equal(REQUEST_74_EVENT_INVENTORY.length, 5);
  assert.equal(REQUEST_74_VOICE_MATRIX.length, 15);
  assert.equal(validateRequest74VoiceMapping().valid, true);
  assert.equal(REQUEST_74_EDITORIAL_FIXTURE.filter((row) => row.audioAvailable).length, 3);
  assert.ok(REQUEST_74_EDITORIAL_FIXTURE.filter((row) => row.status === 'text-only').every((row) => row.audio_id === null));
});

test('Request #74: faltantes producen diagnóstico concreto sin fabricar audio', () => {
  const broken = REQUEST_74_VOICE_MATRIX.filter((row) => !(row.locale === 'en-US' && row.event === 'wardrobe-open'));
  const result = validateRequest74VoiceMapping(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.rule === 'row.missing' && error.locale === 'en-US' && error.event === 'wardrobe-open'));
  assert.ok(result.errors.every((error) => error.locale && error.event && 'id' in error && error.message));
});
