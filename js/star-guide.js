/**
 * Múltiplo — Coordinador de guía estrella, voz editorial y efectos sonoros
 * Alcance: MVP-02 (Issue #2 - Estrella guía e instrucciones con voz en español)
 * 
 * Cumple con:
 * - Selección de locuciones editoriales con degradación elegante si falta el recurso
 * - Texto siempre visible como fuente de verdad
 * - Repetición de última instrucción sin alterar pregunta o progreso
 * - Ciclo de cancelación para evitar solapamiento de discursos
 * - Modo silencioso como interruptor único (persiste en localStorage tolerante)
 * - Efectos sonoros WAV discretos y no bloqueantes (absorbe rechazos y archivos faltantes)
 * - Estados de mascota: normal, hablando, celebrando, pensando (con iconografía + texto)
 * - Sin backend, sin dependencias externas, sin recopilación de datos de menores
 */

import { WORLD_AUDIO_PACKS, worldAudioRoot } from './world-audio-packs.js';
import { resolveAdventureVoice } from './editorial-contract.js';
import {
  EDITORIAL_MANIFEST_PATH,
  resolveAdventureAudioTrigger,
  resolveEditorialManifestEntry
} from './adventure-audio.js';

async function defaultEditorialManifestLoader() {
  const response = await fetch(EDITORIAL_MANIFEST_PATH, { cache:'no-store' });
  if (!response.ok) return null;
  const base = await response.json();
  if (!Array.isArray(base?.entries)) return base;
  const supplements = await Promise.all(WORLD_AUDIO_PACKS.map(async pack => {
    try {
      const result = await fetch(worldAudioRoot(pack) + '/manifest.json', { cache:'no-store' });
      const data = result.ok ? await result.json() : null;
      return Array.isArray(data?.entries) ? data.entries.filter(entry => entry?.audio_id?.startsWith(pack.prefix)) : [];
    } catch { return []; }
  }));
  return { ...base, entries:[...base.entries, ...supplements.flat()] };
}

export const MASCOT_ASSETS = {
  normal: 'assets/mascot/normal.svg',
  hablando: 'assets/mascot/hablando.svg',
  celebrando: 'assets/mascot/celebrando.svg',
  pensando: 'assets/mascot/pensando.svg'
};

export const AUDIO_ASSETS = {
  acierto: 'assets/audio/acierto.wav',
  intento: 'assets/audio/intento.wav',
  celebracion: 'assets/audio/celebracion.wav',
  avance: 'assets/audio/avance.wav',
  cerdo: 'assets/audio/cerdo.wav',
  caballo: 'assets/audio/caballo.wav',
  cuervo: 'assets/audio/cuervo.wav',
  rio: 'assets/audio/rio.wav',
  manzana_vuelo: 'assets/audio/manzana_vuelo.wav',
  manzana_caida: 'assets/audio/manzana_caida.wav',
  ruedas_bici: 'assets/audio/ruedas_bici.wav',
  ruedas_tren: 'assets/audio/ruedas_tren.wav',
  ruedas_aplauso: 'assets/audio/ruedas_aplauso.wav',
  ruedas_camion: 'assets/audio/ruedas_camion.wav',
  ruedas_rugido: 'assets/audio/ruedas_rugido.wav',
  trio_pollito: 'assets/audio/trio_pollito.wav',
  trio_abejas: 'assets/audio/trio_abejas.wav',
  trio_redoble: 'assets/audio/trio_redoble.wav',
  trio_estampida: 'assets/audio/trio_estampida.wav',
  trio_caballos_corral: 'assets/audio/trio_caballos_corral.wav',
  clic: 'assets/audio/clic.wav'
};

export const GUIDE_STATES = {
  NORMAL: 'normal',
  HABLANDO: 'hablando',
  CELEBRANDO: 'celebrando',
  PENSANDO: 'pensando'
};

export const STATE_DESCRIPTIONS = {
  normal: { text: 'Lista', icon: '⭐', label: 'Mascota lista' },
  hablando: { text: 'Hablando', icon: '🗣️', label: 'Mascota explicando' },
  celebrando: { text: '¡Muy bien!', icon: '🎉', label: 'Mascota celebrando' },
  pensando: { text: 'Pensando', icon: '🤔', label: 'Mascota pensando' }
};

export const GUIDE_SCRIPT = {
  bienvenida: '¡Hola! Vamos a jugar',
  demostracion: 'Mira: tres grupos de dos',
  pregunta: '¿Cuántos hay en total?',
  acierto: '¡Muy bien!',
  reintento: 'Cuenta otra vez',
  cierre: '¡Terminaste la aventura!',
  pista: 'Mira los grupos: cada grupo tiene la misma cantidad de manzanas.'
};

export const SOUND_STORAGE_KEY = 'multiplo_sound_enabled';

function revokeObjectUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('blob:') || typeof URL?.revokeObjectURL !== 'function') return;
  try { URL.revokeObjectURL(url); } catch (_) {}
}

/**
 * Lee la preferencia de sonido de forma tolerante a fallos de almacenamiento local.
 * Si localStorage está ausente, restringido o corrupto, retorna el valor seguro por defecto (true).
 */
export function getStoredSoundPreference(storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
  if (!storage) return true;
  try {
    const val = storage.getItem(SOUND_STORAGE_KEY);
    if (val === 'false') return false;
    if (val === 'true') return true;
    return true; // Por defecto activado en primera sesión
  } catch (_e) {
    return true;
  }
}

/**
 * Guarda la preferencia de sonido de forma tolerante.
 * Si localStorage arroja error (ej. modo incógnito estricto o cuota), no bloquea la ejecución.
 */
export function setStoredSoundPreference(enabled, storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
  if (!storage) return false;
  try {
    storage.setItem(SOUND_STORAGE_KEY, String(Boolean(enabled)));
    return true;
  } catch (_e) {
    return false;
  }
}

/**
 * Reproduce un efecto de sonido discreto si el sonido está habilitado.
 * Absorbe silenciosamente errores de carga, archivos faltantes y restricciones de autoplay.
 */
export function playAudioEffect(effectName, soundEnabled = true, audioFactory = (typeof Audio !== 'undefined' ? (src) => new Audio(src) : null)) {
  if (!soundEnabled) return null;
  const assetPath = AUDIO_ASSETS[effectName];
  if (!assetPath || !audioFactory) return null;

  try {
    const audio = audioFactory(assetPath);
    if (audio && typeof audio.play === 'function') {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((_err) => {
          // Fallo de reproducción (ej. autoplay bloqueado) absorbido sin romper la UX
        });
      }
      return audio;
    }
  } catch (_e) {
    // Error al instanciar Audio absorbido
  }
  return null;
}

/**
 * Clase coordinadora de la guía estrella
 */
export class StarGuideCoordinator {
  constructor(options = {}) {
    this.storage = options.storage !== undefined ? options.storage : (typeof localStorage !== 'undefined' ? localStorage : null);
    this.audioFactory = options.audioFactory !== undefined ? options.audioFactory : (typeof Audio !== 'undefined' ? (src) => new Audio(src) : null);
    this.audioCache = options.audioCache || null;
    this.editorialManifest = options.editorialManifest || null;
    this.editorialManifestLoader = options.editorialManifestLoader !== undefined
      ? options.editorialManifestLoader
      : defaultEditorialManifestLoader;
    this._editorialManifestPromise = null;
    this.catalogVersion = options.catalogVersion || 'unknown';
    this.namespace = options.namespace || 'guest';
    this.localeProvider = options.localeProvider || (() => options.locale || 'es-419');
    this._online = options.online !== undefined ? Boolean(options.online) : globalThis.navigator?.onLine !== false;
    this._connectionTarget = options.connectionTarget || (typeof window !== 'undefined' ? window : null);
    this._onOnline = () => { this._online = true; };
    this._onOffline = () => { this._online = false; this.cancelSpeech(); };
    this._connectionTarget?.addEventListener?.('online', this._onOnline);
    this._connectionTarget?.addEventListener?.('offline', this._onOffline);
    
    this.onStateChange = options.onStateChange || (() => {});
    this.onInstructionChange = options.onInstructionChange || (() => {});
    this.onAudioStatusChange = options.onAudioStatusChange || (() => {});

    this.soundEnabled = getStoredSoundPreference(this.storage);
    this.currentState = GUIDE_STATES.NORMAL;
    this.lastInstruction = '';
    this.activeNarrationId = 0;
    this.lastNarration = null;
    this._hasUserGesture = false;
    this._gestureEpoch = 0;
    this._autoplayBlocked = false;
    this._lastAttemptGestureEpoch = -1;
    this.currentSpeechAudio = null;
    this.currentSpeechObjectUrl = null;
    this.currentEffectAudio = null;
    this.sceneOneShot = null;
  }

  isOffline() {
    return !this._online;
  }

  setOnline(online) {
    this._online = Boolean(online);
    if (!this._online) this.cancelSpeech();
    return !this._online;
  }

  async preloadNarration({ audioId, locale, resource } = {}) {
    if (!this.audioCache?.put) return Object.freeze({ ok: false, code: 'cache-unavailable', retry: false });
    try {
      return await this.audioCache.put({ catalogVersion: this.catalogVersion, locale, audioId, namespace: this.namespace }, resource);
    } catch (error) {
      this.onAudioStatusChange({ code: 'cache-error', audio_id: audioId, locale, error });
      return Object.freeze({ ok: false, code: 'cache-error', retry: false });
    }
  }

  async cacheOnlineNarration({ audioId, locale, resource } = {}) {
    if (this.isOffline() || !this.audioCache?.put || !resource?.url) return null;
    try {
      let blob = resource.blob;
      if (!blob && typeof fetch === 'function') {
        const response = await fetch(resource.url, { cache: 'force-cache' });
        if (!response.ok) throw new Error(`audio resource response ${response.status}`);
        blob = await response.blob();
      }
      if (!blob) return null;
      return await this.preloadNarration({ audioId, locale, resource: { ...resource, blob } });
    } catch (error) {
      this.onAudioStatusChange({ code: 'cache-error', audio_id: audioId, locale, url: resource.url, error });
      return Object.freeze({ ok: false, code: 'cache-error', retry: false });
    }
  }

  get currentAudio() {
    return this.currentSpeechAudio;
  }

  set currentAudio(audio) {
    this.currentSpeechAudio = audio;
  }

  notifyUserGesture() {
    this._hasUserGesture = true;
    this._gestureEpoch += 1;
    return this._gestureEpoch;
  }

  hasUserGesture() {
    return this._hasUserGesture;
  }

  setState(state) {
    if (!Object.values(GUIDE_STATES).includes(state)) return;
    this.currentState = state;
    this.onStateChange(state, STATE_DESCRIPTIONS[state]);
  }

  getState() {
    return this.currentState;
  }

  isSoundEnabled() {
    return this.soundEnabled;
  }

  toggleSound() {
    return this.setSoundEnabled(!this.soundEnabled);
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = Boolean(enabled);
    setStoredSoundPreference(this.soundEnabled, this.storage);
    if (!this.soundEnabled) {
      this.cancelSpeech();
      this.stopCurrentEffectAudio();
      this.setSceneAmbience(null);
    }
    return this.soundEnabled;
  }

  stopCurrentAudio() {
    if (this.currentSpeechAudio && typeof this.currentSpeechAudio.pause === 'function') {
      try {
        this.currentSpeechAudio.pause();
        this.currentSpeechAudio.currentTime = 0;
      } catch (_e) {}
    }
    revokeObjectUrl(this.currentSpeechObjectUrl);
    this.currentSpeechAudio = null;
    this.currentSpeechObjectUrl = null;
    this.mixSceneAudio();
  }

  stopCurrentEffectAudio() {
    if (this.currentEffectAudio && typeof this.currentEffectAudio.pause === 'function') {
      try {
        this.currentEffectAudio.pause();
        this.currentEffectAudio.currentTime = 0;
      } catch (_e) {}
    }
    this.currentEffectAudio = null;
    this.sceneOneShot = null;
  }

  cancelSpeech() {
    this.activeNarrationId++;
    this.stopCurrentAudio();
    if (this.currentState === GUIDE_STATES.HABLANDO) {
      this.setState(GUIDE_STATES.NORMAL);
    }
  }

  hasEditorialClip(audioId, locale, expectedText) {
    const clip = resolveEditorialManifestEntry(this.editorialManifest, { audioId, locale });
    return Boolean(clip && (expectedText === undefined || clip.text === expectedText));
  }

  async preloadEditorialManifest() {
    if (this.editorialManifest) return this.editorialManifest;
    if (this._editorialManifestPromise) return this._editorialManifestPromise;
    if (typeof this.editorialManifestLoader !== 'function') return null;
    this._editorialManifestPromise = Promise.resolve()
      .then(() => this.editorialManifestLoader())
      .then((manifest) => {
        if (manifest && Array.isArray(manifest.entries)) {
          this.editorialManifest = manifest;
        }
        this._editorialManifestPromise = null;
        return this.editorialManifest;
      })
      .catch(() => {
        this._editorialManifestPromise = null;
        return null;
      });
    return this._editorialManifestPromise;
  }

  /**
   * Presenta una instrucción en texto y la narra si el navegador y la preferencia lo permiten.
   * La instrucción escrita siempre se actualiza.
   * Cancela cualquier narración previa antes de comenzar la nueva para evitar solapamientos.
   */
  speakInstruction(text, options = {}) {
    if (!text) return null;
    this.lastInstruction = text;
    this.onInstructionChange(text);

    // Cancelar siempre cualquier discurso previo para evitar solapamientos
    this.cancelSpeech();

    const returnState = options.returnState || GUIDE_STATES.NORMAL;
    const narrationId = ++this.activeNarrationId;
    const locale = options.locale || this.localeProvider() || 'es-419';
    const association = options.editorialAssociation || resolveAdventureVoice(options.event, locale);
    const audioId = options.audioId || options.clipId || association?.audio_id || null;
    // Only catalog entries for the current locale can supply spoken audio.
    // An absent clip keeps the on-screen instruction without switching voice.
    return this._speakEditorialInstruction(text, { ...options, locale, audioId }, narrationId, returnState);
  }

  _speakEditorialInstruction(text, options, narrationId, returnState) {
    const { onComplete, ...replayOptions } = options;
    this.lastNarration = { text, options: replayOptions, clip: null, attemptGestureEpoch: this._gestureEpoch };
    if (!this.soundEnabled || !this._hasUserGesture) {
      this.setState(returnState);
      return null;
    }
    const locale = options.locale || this.localeProvider() || 'es-419';
    const trigger = resolveAdventureAudioTrigger(options.event, { locale, activity: options.activity });
    const targetAudioId = options.audioId || trigger?.audio_id || null;
    if (!targetAudioId) {
      this.onAudioStatusChange({ code: 'resource-missing', text, audio_id: null, locale });
      this.setState(returnState);
      try { onComplete?.('resource-missing'); } catch (_e) { /* Completion must not break the textual fallback. */ }
      return null;
    }

    const playWithManifest = (manifest) => {
      if (this.activeNarrationId !== narrationId) return null;
      if (!this.soundEnabled || !this._hasUserGesture) {
        this.setState(returnState);
        return null;
      }
      const entry = resolveEditorialManifestEntry(manifest, { audioId: targetAudioId, locale });
      if (!entry) {
        this.onAudioStatusChange({ code: 'resource-missing', text, audio_id: targetAudioId, locale });
        this.setState(returnState);
        try { onComplete?.('resource-missing'); } catch (_e) { /* Completion must not break the textual fallback. */ }
        return null;
      }
      const clip = {
        id: entry.audio_id,
        file: entry.staticPath,
        expectedText: entry.text || text,
        locale: entry.locale
      };
      this.lastNarration = { text, options: replayOptions, clip, attemptGestureEpoch: this._gestureEpoch };
      const onMedia = typeof options.onMedia === 'function'
        ? media => options.onMedia(media, entry.entry.count_cues_ms) : null;
      return this._playClipWithCacheOrDirect({ clip, text, locale, narrationId, returnState, onComplete, onMedia });
    };

    if (this.editorialManifest) {
      return playWithManifest(this.editorialManifest);
    }
    return this.preloadEditorialManifest().then((manifest) => playWithManifest(manifest));
  }

  _playClipWithCacheOrDirect({ clip, text, locale, narrationId, returnState, onComplete, onMedia }) {
    const createAudio = (source) => {
      let audio;
      try { audio = this.audioFactory?.(source); } catch (_e) { audio = null; }
      return audio;
    };
    if (this.isOffline() && this.audioCache?.get) {
      const cacheRequest = this.audioCache.get({ catalogVersion: this.catalogVersion, locale, audioId: clip.id, namespace: this.namespace });
      const offlinePlayback = Promise.resolve(cacheRequest).then((cached) => {
        if (this.activeNarrationId !== narrationId) return;
        if (!cached) {
          this.onAudioStatusChange({ code: 'cache-miss', text, audio_id: clip.id || null, locale });
          this.setState(returnState);
          try { onComplete?.('cache-miss'); } catch (_e) { /* Completion must not break the textual fallback. */ }
          return;
        }
        let source = cached.url || clip.file;
        if (cached.blob && typeof URL?.createObjectURL === 'function') {
          try { source = URL.createObjectURL(cached.blob); } catch (_) {}
        }
        const audio = this._startNarrationAudio({ audio: createAudio(source), text, clip, narrationId, returnState, onComplete, onMedia, url: source, objectUrl: cached.blob && source.startsWith('blob:') ? source : null });
        if (!audio) {
          this.setState(returnState);
          try { onComplete?.('error'); } catch (_e) { /* Completion must not break the textual fallback. */ }
        }
        return audio;
      }).catch((error) => {
        if (this.activeNarrationId !== narrationId) return;
        this.onAudioStatusChange({ code: 'cache-error', text, audio_id: clip.id || null, error });
        this.setState(returnState);
        try { onComplete?.('error'); } catch (_e) { /* Completion must not break the textual fallback. */ }
      });
      return offlinePlayback;
    }
    void this.cacheOnlineNarration({ audioId: clip.id, locale, resource: { url: clip.file } });
    const audio = createAudio(clip.file);
    return this._startNarrationAudio({ audio, text, clip, narrationId, returnState, onComplete, onMedia, url: clip.file, objectUrl: null });
  }

  _startNarrationAudio({ audio, text, clip, narrationId, returnState, onComplete, onMedia, url, objectUrl = null }) {
    if (!audio || typeof audio.play !== 'function') {
      revokeObjectUrl(objectUrl);
      this.onAudioStatusChange({ code: 'invalid-player', text, audio_id: clip.id || null });
      return null;
    }
    this.currentAudio = audio;
    this.mixSceneAudio();
    this.currentSpeechObjectUrl = objectUrl;
    try { onMedia?.(audio); } catch (_) { /* Keep spoken guidance if the visual was removed. */ }
    let completed = false;
    const finish = (result = 'ended') => {
      if (this.activeNarrationId !== narrationId || completed) return;
      completed = true;
      revokeObjectUrl(objectUrl);
      this.currentSpeechObjectUrl = null;
      this.currentAudio = null;
      this.mixSceneAudio();
      this.setState(returnState);
      try { onComplete?.(result); } catch (_e) { /* Completion must not break audio cleanup. */ }
    };
    audio.onended = () => finish('ended');
    audio.onerror = () => {
      this.onAudioStatusChange({ code: 'resource-corrupt', text, audio_id: clip.id || null });
      finish('error');
    };
    if (returnState === GUIDE_STATES.NORMAL) {
      audio.onplay = () => {
        if (this.activeNarrationId === narrationId) {
          this._autoplayBlocked = false;
          this.setState(GUIDE_STATES.HABLANDO);
        }
      };
    }
    try {
      const result = audio.play();
      result?.catch?.((error) => {
        this._autoplayBlocked = true;
        this._lastAttemptGestureEpoch = this._gestureEpoch;
        this.onAudioStatusChange({ code: 'play-rejected', error, text, audio_id: clip.id || null });
        finish('error');
      });
    } catch (error) {
      this._autoplayBlocked = true;
      this._lastAttemptGestureEpoch = this._gestureEpoch;
      this.onAudioStatusChange({ code: 'play-rejected', error, text, audio_id: clip.id || null });
      finish('error');
    }
    return audio;
  }

  /**
   * Repite la última instrucción emitida sin alterar progreso ni preguntas.
   */
  repeatLastInstruction() {
    if (!this.lastNarration) return null;
    if (this._autoplayBlocked && this._gestureEpoch <= this._lastAttemptGestureEpoch) return null;
    return this.speakInstruction(this.lastNarration.text, this.lastNarration.options);
  }

  getLastInstruction() {
    return this.lastInstruction;
  }

  /**
   * Dispara un efecto sonoro respetando soundEnabled sin interferir con el canal de narración.
   */
  mixSceneAudio() {
    if (this.sceneAmbience) this.sceneAmbience.volume = this.currentAudio ? .065 : .17;
    if (this.sceneOneShot) this.sceneOneShot.volume = this.currentAudio ? .22 : .63;
  }

  setSceneAmbience(name) {
    if (!this.soundEnabled) name = null;
    if (this.sceneAmbienceName === name && this.sceneAmbience && !this.sceneAmbience.paused) return;
    this.sceneAmbience?.pause();
    this.sceneAmbienceName = name;
    this.sceneAmbience = name ? playAudioEffect(name, true, source => {
      const loop = this.audioFactory?.(source);
      if (loop) { loop.loop = true; loop.volume = this.currentAudio ? .065 : .17; }
      return loop;
    }) : null;
  }

  playSceneEffect(name) {
    if (!this.soundEnabled) return null;
    this.stopCurrentEffectAudio();
    this.currentEffectAudio = playAudioEffect(name, true, source => {
      const effect = this.audioFactory?.(source);
      if (effect) effect.volume = this.currentAudio ? .22 : .63;
      return effect;
    });
    this.sceneOneShot = this.currentEffectAudio;
    return this.currentEffectAudio;
  }

  playEffect(name) {
    // Un efecto nuevo pertenece al evento actual: una locución anterior no
    // debe seguir sonando por debajo del feedback ni reactivar su estado.
    this.cancelSpeech();
    this.stopCurrentEffectAudio();
    const audio = playAudioEffect(name, this.soundEnabled, this.audioFactory);
    this.currentEffectAudio = audio;
    return audio;
  }
}
