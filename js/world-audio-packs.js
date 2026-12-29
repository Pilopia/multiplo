export const WORLD_AUDIO_PACKS = Object.freeze([
  Object.freeze({ folder: 'mundo-manzana', prefix: 'mm_', v4All: false }),
  Object.freeze({ folder: 'mundo-ruedas', prefix: 'wr_', v4All: true }),
  Object.freeze({ folder: 'mundo-trio', prefix: 'mt_', v4All: true }),
]);
export function worldAudioPackFor(id) {
  return typeof id === 'string' ? WORLD_AUDIO_PACKS.find(pack => id.startsWith(pack.prefix)) ?? null : null;
}
export function worldAudioRoot(pack) { return 'assets/audio/' + pack.folder; }
export function isWorldAudioFile(relative) {
  const match = /^audio\/([a-z-]+)\/(es-419|en-US|pt-BR)\/([a-z0-9_]+)\.mp3$/.exec(relative);
  return Boolean(match && worldAudioPackFor(match[3])?.folder === match[1]);
}
