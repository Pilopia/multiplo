// Approved editorial route fixtures; no historic WAV assets are needed.
const ids = ['adv_groups_build_instruction','pregunta_03x02','evento_bienvenida','adv_retry_01'];
export const EDITORIAL_TEST_MANIFEST = {
  entries: ids.map(audio_id => ({audio_id,locale:'es-419',filename:`es-419/${audio_id}.mp3`,status:'validated'}))
};
