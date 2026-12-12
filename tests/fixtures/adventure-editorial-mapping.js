import { ADVENTURE_VOICE_MATRIX } from '../../js/editorial-contract.js';

/** Fixture sintético local: UI, contexto, locale y guion editorial no se mezclan. */
export const ADVENTURE_TSV_FIXTURE = Object.freeze(ADVENTURE_VOICE_MATRIX
  .filter((row) => row.status === 'associated')
  .map((row) => Object.freeze({
    id: row.canonical_id,
    locale: row.locale,
    text_visible: row.text,
    context: row.context,
    ...(row.locale === 'es-419'
      ? { texto_es_original: row.text, texto_es_tts_v4: `${row.text} ` }
      : row.locale === 'pt-BR'
        ? { pt_BR: row.text, texto_pt_BR_tts_v4: `${row.text} ` }
        : { en_US: row.text, texto_en_US_tts_v4: `${row.text} ` })
  })));

export const ADVENTURE_MAPPING_FIXTURES = Object.freeze({
  valid: ADVENTURE_VOICE_MATRIX,
  missingId: Object.freeze({ ...ADVENTURE_VOICE_MATRIX.find((row) => row.event === 'greeting' && row.locale === 'es-419'), canonical_id: null, audio_id: null, status: 'associated' }),
  unassociatedId: Object.freeze({ ...ADVENTURE_VOICE_MATRIX.find((row) => row.event === 'greeting' && row.locale === 'es-419'), canonical_id: 'evento_inventado', audio_id: 'evento_inventado' }),
  incompatibleLocale: Object.freeze({ ...ADVENTURE_VOICE_MATRIX.find((row) => row.event === 'greeting' && row.locale === 'es-419'), locale: 'fr-FR' }),
  missingText: Object.freeze({ ...ADVENTURE_VOICE_MATRIX.find((row) => row.event === 'greeting' && row.locale === 'es-419'), text: '' })
});
