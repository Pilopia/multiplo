import { BASE_CATALOG, CONTRACT_FIXTURES } from '../../js/i18n-contract.js';

export const I18N_FIXTURE_ORIGIN = 'tests/fixtures/i18n-contract-fixtures.js';
export const COMPLETE_ES_CATALOG = BASE_CATALOG;
export const INCOMPLETE_LOCALE_FIXTURES = Object.freeze({
  'pt-BR': CONTRACT_FIXTURES['pt-BR'],
  'en-US': CONTRACT_FIXTURES['en-US']
});

