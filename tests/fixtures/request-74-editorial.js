import { REQUEST_74_VOICE_MATRIX } from '../../js/editorial-contract.js';

/** Fixture local del contrato #74: no contiene MP3 ni transporte remoto. */
export const REQUEST_74_EDITORIAL_FIXTURE = Object.freeze(REQUEST_74_VOICE_MATRIX.map((row) => Object.freeze({
  ...row,
  url: 'fixture://request-74/editorial.tsv',
  audioAvailable: row.status === 'associated'
})));
