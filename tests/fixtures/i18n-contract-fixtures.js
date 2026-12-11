import { BASE_CATALOG, CONTRACT_FIXTURES, PT_BR_CATALOG, EN_US_CATALOG } from '../../js/i18n-contract.js';

export const I18N_FIXTURE_ORIGIN = 'tests/fixtures/i18n-contract-fixtures.js';
export const COMPLETE_ES_CATALOG = BASE_CATALOG;
export const COMPLETE_PT_BR_CATALOG = PT_BR_CATALOG;
export const COMPLETE_EN_US_CATALOG = EN_US_CATALOG;
export const INCOMPLETE_LOCALE_FIXTURES = Object.freeze({
  'en-US': CONTRACT_FIXTURES['en-US']
});
