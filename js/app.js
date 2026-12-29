import {learningMoment, resolveLearningEvent, renderLearningOptions, renderLearningFeedback, renderLearningPrompt, setLearningContinue, waitForLearningMedia} from './learning-moment.js';
/**
 * Múltiplo — Base web estática, navegación, guía de la estrella y motor de juego
 * Alcance: MVP-01 a MVP-04 (Shell + Guía + Demostración Aprende + Motor de preguntas evaluables)
 * Sin backend, sin cuentas, sin analítica ni persistencia de progreso ficticia.
 */

import {
  StarGuideCoordinator,
  MASCOT_ASSETS,
  AUDIO_ASSETS,
  GUIDE_STATES,
  GUIDE_SCRIPT,
  STATE_DESCRIPTIONS
} from './star-guide.js';

import {
  createAprendeModel,
  selectAprendeFactors,
  renderAprende,
  MANZANA_ASSET
} from './aprende.js';
import {
  createGroupingState,
  groupingSnapshot,
  renderGroupingPractice,
  toggleGroupingOrientation,
  changeSelectedGroupItems,
  selectGrouping,
  changeGroupCount,
  resetGrouping,
  setGroupingTarget,
  isGroupingStateValid,
  validateGroupingActivityPayload
} from './agrupaciones.js';

import {
  createQuestionRound,
  evaluateAnswer,
  revealHint,
  advanceRound,
  MODALITIES,
  getLevelA,
  createSessionSeed
} from './question-engine.js';
import {
  createRepresentation,
  createCommutativeRepresentation,
  offerAlternativeSupport
} from './contextual-feedback.js';

import {
  LEVELS_CATALOG,
  MIN_LEVEL,
  MAX_LEVEL,
  getLevelConfig,
  loadProgressionState,
  saveProgressionState,
  isLevelUnlocked,
  getUnlockedLevels,
  closeRoundProgression,
  getTableDomainSummary,
  normalizeHighestUnlockedLevel,
  createInitialProgressionState
} from './progression.js';

import { createLearningHistoryStore, calculateLearningMetrics } from './learning-history.js';
import { createMetricsOutbox } from './metrics-outbox.js';
import { createMetricsSession } from './metrics-session.js';
import { createAuthApi, normalizeProfiles, recoveryPasswordIsValid } from './auth-api.js';
import { createContextController, createContextStorage } from './auth-context.js';
import { createAuthSession } from './auth-session.js';
import { identityErrorMessage, recoveryErrorMessage } from './auth-feedback.js';
import { navigateToAuthorization } from './auth-navigation.js';
import { createProgressApi, createProgressController } from './progress-sync.js';
import { createSessionOrchestrator, SESSION_PHASES } from './session-recovery.js';
import { generateAdventurePlan, recordAdventureEvidence, summarizeAdventureSession } from './adventure-orchestrator.js';
import { createActivitySupportState, resetActivitySupport, recordActivityResponse, chooseActivitySupport, acceptActivitySupport, rejectActivitySupport, createEasierRepresentation, getActivitySupportMessage } from './adventure-support.js';
import { evaluateProductAnswer, isSupportedProductActivity } from './adventure-product-activity.js';
import { evaluateMultiplicationRepresentation, isSupportedMultiplicationRepresentationActivity } from './multiplication-representation-activity.js';
import { createTabla1SceneState, renderTabla1Scene, serializeTabla1SceneState } from './tabla-1-scene.js';
import { createTabla1CommuteState, renderTabla1CommuteScene, serializeTabla1CommuteState } from './tabla-1-commute-scene.js';
import {
  PLATE_LIMIT, appleAnimal, appleExplanation, appleReviewFacts, appleReviewQuestion, appleSeries,
  drawAppleGroups, freshAppleChoices, isRiverLayout, isSingleAppleLayout, shuffleAppleChoices,
  renderAppleExplanation, renderAppleSeries, renderEarlyAppleAction, solvedBasketComparison
} from './mundo-manzana-early.js';
import { initialAppleQuest, isAppleQuest, renderAppleQuest, solvedAppleQuest } from './mundo-manzana-huerto.js';
import { bindSpokenCount } from './spoken-count.js';
import { makeSpokenText } from './spoken-text.js';
import { createWorldMap } from './world-map.js';
import { createWheelsWorld } from './mundo-ruedas-ui.js';
import { createTrioWorld, trioWorldTitle } from './mundo-trio-ui.js';
import { celebrateAppleSeries, clearAppleCelebration } from './mundo-manzana-celebraciones.js';
import {
  readTabla1Coverage,
  getTabla1CoverageStorageKey,
  recordTabla1CommuteCompleted,
  recordTabla1FactorActionCompleted,
  recordTabla1IntroCompleted,
  recordTabla1MultiplicationCoverage,
  recordTabla1ReviewFactorCovered
} from './tabla-1-coverage.js';
import { getFolaText } from './fola-adventure-text.js';
import {
  createSeriesAnswerState,
  createSeriesOptions,
  evaluateSeriesAnswer,
  isSupportedSeriesActivity,
  moveSeriesTerm
} from './adventure-series-activity.js';
import { attachPointerDrag } from './drag-interaction.js';
import {
  OPTIONAL_TYPES,
  generateOptionalActivity,
  evaluateOptionalActivity,
  createRepeatedSumVariantState,
  evaluateRepeatedSumVariant,
  validateRepeatedSumVariantActivity,
  createOptionalPracticeStore,
  renderOptionalCatalog
} from './optional-practice.js';
import { generateCatalogActivity, renderAdventureCatalog, ACTIVITY_CATALOG } from './activity-catalog.js';
import { evaluatePatternAction, validatePatternPayload } from './pattern-activity.js';
import { createMemoryAssociationState, selectMemoryCard, validateMemoryAssociationPayload } from './memory-association-activity.js';
import { adventureTransitionDecision, classifyAdventureActivity, isOptionalAdventureActivity, ADVENTURE_ACTIVITY_STATES } from './adventure-transition-guard.js';
import {
  createTransitionChallenge,
  createTransitionCoordinator
} from './optional-transition-challenges.js';
import { createI18nRuntime, createLocalePreferenceStore, renderLanguageSelector } from './i18n-contract.js';
import { createRewardStore, deriveCycleRewardEvidence } from './achievements-rewards.js';
import { createAccessoryStore, renderAccessoryLayers } from './accessory-layer-composition.js';
import { createCelebrationStore, createCelebrationPayload, renderWardrobe } from './wardrobe-celebration.js';
import { createAudioCacheAdapter } from './offline-audio-cache.js';
import { resolveActivityInstructionAudioId, resolveActivitySupportAudioId, staticEditorialAudioPath } from './adventure-audio.js';

(function () {
  'use strict';

  // Una sola resolución i18n, compatible con `language: es`; la preferencia es
  // presentación local y nunca forma parte del checkpoint de aprendizaje.
  const initialLanguagePreference = createLocalePreferenceStore({ namespace: 'guest' });
  let guide;
  const i18n = createI18nRuntime({
    language: document.documentElement.lang || 'es',
    preference: initialLanguagePreference.read(),
    browserLanguages: navigator.languages || [navigator.language],
    onLanguageChange: (change) => {
      // La narración activa se invalida antes de cambiar el texto o el locale
      // operativo; el evento no selecciona ni resuelve clips editoriales.
      guide?.cancelSpeech();
      // La preferencia pertenece al namespace activo, no siempre al invitado.
      // Esto conserva el idioma de cada perfil aislado tras una recarga.
      languagePreference?.write(change.logical);
      document.documentElement.lang = change.effective === 'es-419' ? 'es' : change.effective;
      applyI18nToDocument();
      renderLanguageControls();
      syncSoundControls();
      const banner = document.getElementById('storage-status-banner');
      if (banner && !banner.hidden && banner.dataset.i18nKey) {
        banner.textContent = i18n.fallback(banner.dataset.i18nKey, banner.textContent);
      }
      updateLevelsView();
      refreshDynamicStatusText(document.getElementById('identity-status'));
      refreshDynamicStatusText(document.getElementById('profiles-status'));
      refreshDynamicStatusText(document.getElementById('progress-sync-status'));
      const wardrobeSurface = document.getElementById('wardrobe-surface');
      const wardrobeFinSurface = document.getElementById('wardrobe-surface-fin');
      if ((wardrobeSurface && !wardrobeSurface.hidden) || (currentView === 'fin' && wardrobeFinSurface && !wardrobeFinSurface.hidden)) {
        renderWardrobeSurface();
      }
      if (currentView === 'inicio') {
        const subtitle = document.querySelector('#view-inicio .instruction-text');
        if (subtitle && !subtitle.hidden) prepareWelcomeCopy(hasPreviousProgress());
        else {
          const heading = document.getElementById('heading-inicio');
          if (heading) heading.textContent = i18n.fallback('adventure.welcome', '¡Hola! Soy Múltiplo');
        }
      } else if (currentView === 'aventura') {
        renderAdventureView();
      } else if (currentView === 'mapa') {
        renderTrioMapLabel();
        worldMap?.render();
      } else if (currentView === 'trio') {
        trioWorld?.refreshLocale();
      } else if (currentView === 'ruedas') {
        wheelsWorld?.refreshLocale();
      } else if (currentView === 'fin') {
        renderFinView(lastFinSummary, lastFinProgressionResult);
        renderCelebrationSurface();
      }
      document.dispatchEvent(new CustomEvent('multiplo:languagechange', { detail: change }));
    }
  });
  document.documentElement.lang = i18n.effectiveLocale() === 'es-419' ? 'es' : i18n.effectiveLocale();
  const I18N_NODES = Object.freeze({
    'btn-start-game': 'adult.guest',
    'btn-welcome-continue': 'adventure.continue',
    'btn-adventure-start': 'adventure.start.action',
    'entry-readiness-status': 'home.entry.preparing',
    'btn-save-progress': 'home.adults.entry',
    'mascot-status-inicio-text': 'adventure.mascot.ready',
    'identity-heading': 'adult.area',
    'btn-adult-back': 'adult.back',
    'btn-logout': 'adult.logout',
    'btn-google-login': 'adult.google.login',
    'btn-child-login': 'adult.child.login',
    'btn-child-recovery': 'adult.child.recovery',
    'families-link': 'adult.familieslink',
    'btn-load-profiles': 'adult.profiles.load',
    'btn-enable-progress-sync': 'adult.sync.enable',
    'btn-import-progress': 'adult.sync.import',
    'language-settings-heading': 'adult.language.heading',
    'heading-levels': 'home.levels.heading',
    'btn-open-wardrobe': 'wardrobe.title',
    'adventure-section-tag': 'adventure.section.tag',
    'heading-aventura': 'adventure.heading',
    'adventure-guidance': 'adventure.guidance.default',
    'btn-adventure-next': 'adventure.continue',
    'btn-adventure-skip': 'adventure.skip.action',
    'btn-adventure-exit': 'adventure.exit.action',
    'btn-aprende-continue': 'adventure.continue',
    'mascot-status-fin-text': 'fin.mascot.status',
    'btn-fin-continue': 'celebration.continue',
    'btn-fin-open-wardrobe': 'wardrobe.title',
    'btn-fin-repeat': 'fin.repeat.action',
    'btn-fin-home': 'fin.home.action'
  });
  const I18N_ARIA_NODES = Object.freeze({
    'header-logo': 'home.logo.aria',
    'profiles-list': 'adult.profiles.aria',
    'fin-stars-container': 'fin.stars.aria',
    'fin-summary-box': 'fin.summary.aria'
  });
  const I18N_ALT_NODES = Object.freeze({
    'mascot-img-inicio': 'home.mascot.aria',
    'mascot-img-aprende': 'aprende.mascot.aria',
    'mascot-img-juego': 'juego.mascot.aria',
    'mascot-img-fin': 'fin.mascot.aria'
  });
  function refreshDynamicStatusText(node) {
    if (!node || !node.dataset?.i18nKey) return;
    let params = {};
    if (node.dataset.i18nParams) {
      try { params = JSON.parse(node.dataset.i18nParams); } catch (_) { params = {}; }
    }
    node.textContent = i18n.t(node.dataset.i18nKey, params) ?? node.textContent;
  }
  function applyI18nToDocument() {
    for (const [id, key] of Object.entries(I18N_NODES)) {
      const node = document.getElementById(id);
      if (node) node.textContent = i18n.fallback(key, node.textContent);
    }
    for (const [id, key] of Object.entries(I18N_ARIA_NODES)) {
      const node = document.getElementById(id);
      if (node) node.setAttribute('aria-label', i18n.fallback(key, node.getAttribute('aria-label') || ''));
    }
    for (const [id, key] of Object.entries(I18N_ALT_NODES)) {
      const node = document.getElementById(id);
      if (node) node.setAttribute('alt', i18n.fallback(key, node.getAttribute('alt') || ''));
    }
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (key) node.textContent = i18n.fallback(key, node.textContent);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
      const key = node.getAttribute('data-i18n-aria');
      if (key) node.setAttribute('aria-label', i18n.fallback(key, node.getAttribute('aria-label') || ''));
    });
    const families = document.getElementById('families-link');
    if (families) families.href = 'https://pilopia.com/familias/';
  }
  const familiesLink = document.getElementById('families-link');
  if (familiesLink) familiesLink.textContent = i18n.fallback('adult.familieslink', familiesLink.textContent);
  applyI18nToDocument();

  // Identificadores de las cuatro vistas aprobadas en el MVP
  const VALID_VIEWS = ['portada', 'mapa', 'inicio', 'aventura', 'aprende', 'juego', 'fin'];
  let currentView = 'portada';
  let enteredFromWorldMap = false;
  let lastFinSummary = null;
  let lastFinProgressionResult = null;

  // Estado persistido y en memoria de la progresión de niveles
  const authContext = createContextController();
  const contextStorage = createContextStorage(globalThis.localStorage, authContext);
  const sessionRecoveryCallbacks = {
    onWarning: (message) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; delete banner.dataset.i18nKey; banner.textContent = message; } },
    onInterrupt: () => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.dataset.i18nKey = 'adventure.exit.interrupted'; banner.textContent = i18n.fallback('adventure.exit.interrupted', 'Tu partida quedó lista para volver luego, sin castigo.'); } }
  };
  const makeSessionRecovery = (namespace) => createSessionOrchestrator({ storage: globalThis.localStorage, namespace, ...sessionRecoveryCallbacks });
  let sessionRecovery = makeSessionRecovery('guest');
  sessionRecovery.recover();
  let progressionLoadResult = loadProgressionState(contextStorage);
  let progressionState = progressionLoadResult.state;
  let learningHistory = createLearningHistoryStore({ storage: contextStorage, recoverableSession: () => sessionRecovery.current !== null });
  let languagePreference = initialLanguagePreference;
  let rewardStore = createRewardStore({
    storage: globalThis.localStorage,
    namespace: 'guest',
    onWarning: (key) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.textContent = i18n.t(key) || key; } }
  });
  let accessoryStore = createAccessoryStore({
    storage: globalThis.localStorage,
    namespace: 'guest',
    rewardState: () => rewardStore.read(),
    onWarning: (key) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.textContent = i18n.t(key) || key; } }
  });
  let celebrationStore = createCelebrationStore({
    storage: globalThis.localStorage,
    namespace: 'guest',
    onWarning: (key) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.textContent = i18n.t(key) || key; } }
  });
  function renderLanguageControls() {
    const onSelect = (locale) => {
      languagePreference.write(locale);
      document.documentElement.lang = locale === 'es-419' ? 'es' : locale;
    };
    renderLanguageSelector(document.getElementById('language-selector-header'), { runtime: i18n, onSelect });
    renderLanguageSelector(document.getElementById('language-selector-settings'), { runtime: i18n, onSelect });
  }
  const METRICS_TRANSMISSION_ENABLED = window.__MULTIPLO_METRICS_ENABLED__ === true;
  const metricsSession = createMetricsSession({
    fetchImpl: globalThis.fetch?.bind(globalThis),
    guestEndpoint: window.__MULTIPLO_METRICS_GUEST_ENDPOINT__ || 'https://api.pilopia.com/api/v1/auth/guest'
  });
  const metricsOutbox = createMetricsOutbox({
    enabled: METRICS_TRANSMISSION_ENABLED,
    endpoint: window.__MULTIPLO_METRICS_ENDPOINT__ || 'https://api.pilopia.com/api/v1/analytics/multiplo/deltas',
    session: metricsSession,
    contextKey: () => authContext.get().profileId ? `profile:${authContext.get().profileId}` : 'guest'
  });
  let metricsReady = metricsOutbox.initialize(METRICS_TRANSMISSION_ENABLED
    ? learningHistory.getState()
    : null).catch(() => false);
  const authApi = createAuthApi({ baseUrl: window.__MULTIPLO_API_BASE_URL || 'https://api.pilopia.com' });
  // #4 permanece apagado hasta una acción adulta explícita y no emite tráfico en la carga.
  const progressApi = createProgressApi({
    baseUrl: window.__MULTIPLO_API_BASE_URL || 'https://api.pilopia.com',
    transport: window.__MULTIPLO_PROGRESS_TRANSPORT__ || globalThis.fetch?.bind(globalThis),
    accessToken: null
  });
  const progressSync = createProgressController({ api: progressApi, context: authContext, storage: globalThis.localStorage, enabled: false });
  function reloadContextStorage() {
    const context = authContext.get();
    adventureAnswerStates.clear();
    openAppleQuestion = null;
    lastAdventureAdvance = null;
    adventureChallengeHelp.clear();
    progressionLoadResult = loadProgressionState(contextStorage);
    progressionState = progressionLoadResult.state;
    progressionState.soundEnabled = true;
    sessionRecovery = makeSessionRecovery(context.profileId || 'guest');
    sessionRecovery.setContextGeneration(context.generation);
    sessionRecovery.recover();
    learningHistory = createLearningHistoryStore({ storage: contextStorage, recoverableSession: () => sessionRecovery.current !== null });
    languagePreference = createLocalePreferenceStore({ storage: globalThis.localStorage, namespace: authContext.get().profileId || 'guest' });
    rewardStore = createRewardStore({
      storage: globalThis.localStorage,
      namespace: authContext.get().profileId || 'guest',
      onWarning: (key) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.textContent = i18n.t(key) || key; } }
    });
    accessoryStore = createAccessoryStore({
      storage: globalThis.localStorage,
      namespace: authContext.get().profileId || 'guest',
      rewardState: () => rewardStore.read(),
      onWarning: (key) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.textContent = i18n.t(key) || key; } }
    });
    celebrationStore = createCelebrationStore({
      storage: globalThis.localStorage,
      namespace: authContext.get().profileId || 'guest',
      onWarning: (key) => { const banner = document.getElementById('storage-status-banner'); if (banner) { banner.hidden = false; banner.textContent = i18n.t(key) || key; } }
    });
    renderAllAccessoryLayers();
    const stored = languagePreference.read();
    if (stored) i18n.setLogicalPreference(stored);
    renderLanguageControls();
    updateLevelsView();
  }
  const authSession = createAuthSession({ api: authApi, context: authContext, onChange: (change) => {
    reloadContextStorage();
    metricsReady = metricsOutbox.initialize(METRICS_TRANSMISSION_ENABLED
      ? learningHistory.getState()
      : null).catch(() => false);
    updateIdentityUi(change);
  } });

  function captureMetrics(eventId) {
    if (!METRICS_TRANSMISSION_ENABLED || !eventId) return;
    void metricsReady.then(() => metricsOutbox.capture(eventId, learningHistory.getState())).catch(() => {});
  }

  // Estado de la ronda actual (nivel, demo Aprende, ronda de preguntas y resumen)
  let currentRound = null;
  let forcedAprendeFactors = null;
  let forcedRoundOptions = null;
  let startingFromHome = false;
  let welcomeToken = 0;
  let entryReady = false;
  let entryIntentInFlight = false;
  let welcomeTransitionInFlight = false;
  let levelsVisible = false;
  let groupingState = createGroupingState({ a: 3, b: 2, initialItems: 0 });
  let optionalActivity = null;
  let optionalMode = false;
  let transitionChallenge = null;
  let transitionCoordinator = null;
  const adventureAnswerStates = new Map();
  const lastAppleChoices = new Map();
  let openAppleQuestion = null;
  const adventureChallengeHelp = new Set();
  let adventureGroupingEnabled = false;
  adventureGroupingEnabled = sessionRecovery.current?.plan?.activities?.some((activity) => activity?.family === 'agrupaciones') === true;
  let lastAdventureAdvance = null;
  let adventureInteractionSequence = 0;
  const optionalStore = createOptionalPracticeStore({ storage: globalThis.localStorage });
  const BASE_VIEWS = [...VALID_VIEWS, 'ruedas', 'trio'];
  let wheelsWorld = null;
  let trioWorld = null;
  function renderTrioMapLabel() {
    const name = document.querySelector('#btn-world-trio [data-trio-world-name]');
    if(name) name.textContent = trioWorldTitle(i18n.effectiveLocale());
  }
  let worldMap = null;
  let worldEntry = null;
  let appleReplay = false;
  const appleProfile = () => authContext.get().profileId || 'guest';
  const appleNamespace = () => appleReplay ? appleProfile() + ':map-replay' : appleProfile();
  const appleCompleted = () => readTabla1Coverage(contextStorage, appleProfile()).reviewCoveredFactors.length === 10;
  const ADVENTURE_PHASE_KEYS = Object.freeze({
    warming: 'adventure.phase.warming',
    practice: 'adventure.phase.practice',
    closing: 'adventure.phase.closing'
  });
  const adventureText = (key, parameters, fallback) => i18n.t(key, parameters) || fallback;
  const adventurePhaseLabel = (phase) => adventureText(ADVENTURE_PHASE_KEYS[phase] || ADVENTURE_PHASE_KEYS.warming, {}, 'Calentamiento');
  function adventureSupportText(kind, activity, fallback) {
    const message = getActivitySupportMessage(activity, kind);
    return adventureText(message.key, message.parameters, fallback);
  }
  const B10_I18N_KEY_MAP = Object.freeze({
    b10_grade_label: 'adventure.b10.grade.label',
    b10_guidance_visual: 'adventure.b10.guidance.visual',
    b10_guidance_supported: 'adventure.b10.guidance.supported',
    b10_guidance_independent: 'adventure.b10.guidance.independent',
    b10_representation_complete: 'adventure.b10.representation.complete',
    b10_representation_incomplete: 'adventure.b10.representation.incomplete',
    b10_no_representation: 'adventure.b10.representation.none',
    b10_groups_aria: 'adventure.b10.groups.aria',
    b10_hint_button: 'adventure.b10.hint.button',
    b10_hint_aria: 'adventure.b10.hint.aria',
    b10_hint_groups: 'adventure.b10.hint.groups',
    b10_multiplication_product_prompt: 'adventure.b10.multiplication.product',
    b10_multiplication_groups_prompt: 'adventure.b10.multiplication.groups'
  });
  const ADVENTURE_GRADE_KEYS = Object.freeze({
    'exploración visual': 'adventure.grade.visual',
    'resolución con apoyo': 'adventure.grade.supported',
    'autónoma': 'adventure.grade.independent'
  });
  const localizedGrade = (grade) => {
    const key = ADVENTURE_GRADE_KEYS[grade];
    return key ? adventureText(key, {}, grade) : String(grade || '');
  };
  const b10Text = (key, parameters = {}, fallback = '') => {
    const i18nKey = B10_I18N_KEY_MAP[key] || key;
    const translated = i18n.t(i18nKey, parameters);
    if (translated) return translated;
    const template = getFolaText(key) || fallback;
    return template.replace(/\{(\w+)\}/g, (_, name) => parameters[name] ?? '');
  };

  function isProductActivity(activity, planVersion = sessionRecovery.current?.plan?.version) {
    return isSupportedProductActivity(activity, planVersion);
  }

  function isMultiplicationRepresentationActivity(activity, planVersion = sessionRecovery.current?.plan?.version) {
    return isSupportedMultiplicationRepresentationActivity(activity, planVersion);
  }

  function isSeriesActivity(activity, planVersion = sessionRecovery.current?.plan?.version) {
    return isSupportedSeriesActivity(activity, planVersion);
  }

  function isRepeatedSumActivity(activity) {
    return Boolean(adventureGroupingEnabled
      && activity?.family === 'sumas-repetidas'
      && activity?.payload?.variant
      && validateRepeatedSumVariantActivity(activity.payload));
  }

  function isPatternActivity(activity) {
    return Boolean(activity?.family === 'patrones'
      && activity?.payload?.variant
      && validatePatternPayload(activity.payload));
  }

  function isMemoryActivity(activity) {
    // Las actividades de memoria pueden llegar por la inserción explícita de B06
    // o por la selección normal del catálogo (incluido el cierre). El payload
    // versionado y validado es el contrato común; no exigir un marcador que solo
    // existe en una de esas dos rutas evita convertir una actividad obligatoria
    // válida en una plantilla desconocida.
    return Boolean(activity?.family === 'memoria-asociacion' && validateMemoryAssociationPayload(activity?.payload));
  }

  function isGroupingActivity(activity) {
    return Boolean(adventureGroupingEnabled
      && activity?.family === 'agrupaciones'
      && activity?.interaction === 'grouping-practice-v2'
      && activity?.payload?.variant
      && validateGroupingActivityPayload(activity.payload));
  }

  function isTabla1SceneActivity(activity) {
    return Boolean(activity?.family === 'tabla-1-scene' && activity?.interaction === 'tabla-1-scene-v1');
  }

  function isTabla1CommuteActivity(activity) {
    return Boolean(activity?.family === 'tabla-1-commute' && activity?.interaction === 'tabla-1-commute-v1');
  }

  function isTabla1ObjectActionActivity(activity) {
    return Boolean(activity?.family === 'tabla-1-object-action' && activity?.interaction === 'tabla-1-object-action-v1');
  }

  function earlyAppleFactor(activity) {
    if (!isTabla1ObjectActionActivity(activity)) return 0;
    const factor = Number(activity.payload?.factor);
    return factor === 1 || factor === 2 || isAppleQuest(activity.payload) || isSingleAppleLayout(activity.payload.basketLayout) ? factor : 0;
  }

  function isEarlyAppleQuestion(activity) {
    return isProductActivity(activity) && activity.payload?.world === 'mundo-manzana'
      && !isOptionalAdventureActivity(activity);
  }

  function earlyAppleText(key, params = {}) {
    return adventureText(`adventure.tabla1.early.${key}`, params, '');
  }

  function basketLesson(activity, state) {
    if (state?.status !== 'correct') return null;
    if (isAppleQuest(activity?.payload)) {
      const factor = activity.payload.factor;
      const holder = { 8: 'sack', 9: 'orchard-cart', 10: 'apple-gift' }[factor];
      return (state.mmExplanation ?? 0) === 0 ? [1, factor, 'explainquest' + factor, holder] : null;
    }
    if (!activity?.payload?.teachBaskets) return null;
    const layout = activity.payload.basketLayout ?? 'compareTwo';
    return appleExplanation(layout, state.mmExplanation ?? 0);
  }

  let presentedAppleLesson = null;
  let playingAppleLesson = null;
  const appleLessonToken = (activity, lesson) => activity.id + ':' + lesson[2] + ':' + i18n.effectiveLocale();
  function speakBasketLesson(activity, lesson) {
    const [a, b, key] = lesson;
    const token = appleLessonToken(activity, lesson);
    const current = () => {
      const active = currentAdventureActivity();
      const shown = active && basketLesson(active, getAdventureAnswerState(active));
      return currentView === 'aventura' && shown && appleLessonToken(active, shown) === token;
    };
    const start = (onComplete,follow) => guide.speakInstruction(earlyAppleText(key), {
      event: `apple:explain:${a}x${b}`, audioId: `mm_${key}`, editorialOnly: true,
      activity, returnState: GUIDE_STATES.NORMAL, onComplete,
      onMedia: (media, cues) => {
        bindSpokenCount(document.querySelector(`.mm-explain[data-expression="${a}x${b}"]`), media, cues);
        media?.addEventListener('playing',()=>follow?.(media),{once:true});
      }
    });
    if (presentedAppleLesson === token) return start();
    if (playingAppleLesson?.token === token) return playingAppleLesson.player;
    const entry={token,player:null};
    playingAppleLesson=entry;
    waitForLearningMedia((onComplete,follow)=>entry.player=start(onComplete,follow), {
      isCurrent:()=>true, timeout:11000, settle:()=>{
        if(playingAppleLesson===entry)playingAppleLesson=null;
        if(!current())return;
        presentedAppleLesson=token;
        const next=document.getElementById('btn-adventure-next');
        if(next)setLearningContinue(next,learningMoment('explain','pending',true));
      },
    });
    return entry.player;
  }

  function changeAppleSeries(activity, state, digit) {
    const previous = state.mmSeries.input;
    const definition = appleSeries(activity.payload.seriesAfter, activity.payload.seriesDirection);
    if (!definition) return;
    const digits = String(definition.answer).length;
    const input = digit === '⌫' ? previous.slice(0, -1) : (previous + digit).slice(0, digits);
    state.mmSeries = { input, status: 'pending' };
    persistAdventureInteraction(activity, state, 'tabla1-series-input');
    renderAdventureView();
    document.querySelector(`[data-mm-digit="${digit}"]`)?.focus({ preventScroll: true });
  }

  function checkEarlyAppleAction(activity, state, factor) {
    const correct = isAppleQuest(activity.payload) ? solvedAppleQuest(factor, state.mmQuest)
      : factor === 1 ? state.placed === 1 : solvedBasketComparison(state.mmBaskets, activity.payload.basketLayout);
    if (!correct) state.hadError = true;
    state.status = correct ? 'correct' : 'error';
    state.mmChecked = correct;
    state.accepted = correct;
    persistAdventureInteraction(activity, state, 'tabla1-action-check');
    persistAdventureEvidence(activity, state, { correct, firstAttemptCorrect: correct && !state.hadError });
    if (correct && !(isAppleQuest(activity.payload) && factor >= 7)
      && !(isAppleQuest(activity.payload) && factor === 6
      && !readTabla1Coverage(contextStorage, appleNamespace()).commuteCompleted)
      && !['threeOfOne', 'feedPig', 'crossFive', 'serveSix'].includes(activity.payload.basketLayout)) {
      recordTabla1FactorActionCompleted(contextStorage, appleNamespace(), factor);
    }
    guide.playEffect(correct ? 'acierto' : 'intento');
    renderAdventureView();
    const lesson = basketLesson(activity, state);
    if (lesson) {
      guide.setSceneAmbience(null);
      speakBasketLesson(activity, lesson);
    }
    document.getElementById('btn-adventure-next')?.focus({ preventScroll: true });
    return correct;
  }

  function isConnectedAdventureActivity(activity, planVersion) {
    return isProductActivity(activity, planVersion)
      || isMultiplicationRepresentationActivity(activity, planVersion)
      || isSeriesActivity(activity, planVersion)
      || isPatternActivity(activity)
      || isGroupingActivity(activity)
      || isRepeatedSumActivity(activity)
      || isMemoryActivity(activity)
      || isTabla1SceneActivity(activity)
      || isTabla1CommuteActivity(activity)
      || isTabla1ObjectActionActivity(activity);
  }

  function getAdventureAnswerState(activity) {
    if (!isProductActivity(activity) && !isMultiplicationRepresentationActivity(activity) && !isSeriesActivity(activity) && !isPatternActivity(activity) && !isGroupingActivity(activity) && !isRepeatedSumActivity(activity) && !isMemoryActivity(activity) && !isTabla1SceneActivity(activity) && !isTabla1CommuteActivity(activity) && !isTabla1ObjectActionActivity(activity)) return null;
    const existing = adventureAnswerStates.get(activity.id);
    if (existing) return existing;
    const state = isTabla1CommuteActivity(activity)
      ? serializeTabla1CommuteState(createTabla1CommuteState())
      : isTabla1SceneActivity(activity)
      ? serializeTabla1SceneState(createTabla1SceneState())
      : isRepeatedSumActivity(activity)
      ? createRepeatedSumVariantState(activity.payload)
      : isGroupingActivity(activity)
      ? { ...createGroupingState({ a: activity.payload.a, b: activity.payload.b, variant: activity.payload.variant, initialGroups: activity.payload.initialGroups, totalFixed: activity.payload.variant === 'redistribuir' ? activity.payload.product : null }), status: 'pending', selected: null }
      : isSeriesActivity(activity) ? createSeriesAnswerState(activity)
      : isMemoryActivity(activity) ? createMemoryAssociationState(activity.payload)
      : isTabla1ObjectActionActivity(activity) ? { status: 'pending', placed: 0, ...(isAppleQuest(activity.payload) ? { mmQuest: initialAppleQuest() } : {}) }
      : { status: 'pending', selected: null };
    const persistedActivity = sessionRecovery.current?.state?.activityStates?.[activity.id];
    if (persistedActivity?.recoveryInvalid === true) {
      state.recoveryInvalid = true;
      state.continuable = false;
    } else if (persistedActivity) { Object.assign(state, structuredClone(persistedActivity)); state.accepted = state.status === 'correct'; }
    const persistedSupport = sessionRecovery.current?.state?.c02Support;
    state.c02Support = createActivitySupportState({ activityId: activity.id, previous: persistedSupport?.activityId === activity.id ? persistedSupport : {} });
    state.hintsUsed = state.c02Support.hintUsed ? 1 : (state.hintsUsed || 0);
    adventureAnswerStates.set(activity.id, state);
    return state;
  }

  function persistAdventureSupport(state) {
    const session = sessionRecovery.current;
    if (!session || !state) return;
    sessionRecovery.transition(session.state.phase, { c02Support: state });
  }

  function persistAdventureInteraction(activity, state, kind = 'partial') {
    if (!activity || !state || !sessionRecovery.current) return;
    const stableState = structuredClone(state);
    if (/^tabla1-(action-place|series-(input|check|start)|review-(answer|step))$/.test(kind)) {
      // Draft controls only need the last confirmed state, not a separate ID per tap.
      const session = sessionRecovery.current;
      const saved = session.state.activityStates ?? {};
      sessionRecovery.transition(session.state.phase, {
        activityStates: { ...saved, [activity.id]: { ...saved[activity.id], ...stableState, activityId: activity.id } }
      });
      return;
    }
    sessionRecovery.confirmInteraction({ activityId: activity.id, kind, state: stableState });
  }

  function updateAdventureSupportAfterAnswer(current, result) {
    const state = getAdventureAnswerState(current);
    state.c02Support = recordActivityResponse(state.c02Support, { activityId: current.id, correct: result.correct === true });
    state.hintsUsed = Math.max(state.hintsUsed || 0, state.c02Support.hintUsed ? 1 : 0);
    persistAdventureSupport(state.c02Support);
  }

  function handleAdventureSupport(type, accepted) {
    const current = currentAdventureActivity();
    const state = getAdventureAnswerState(current);
    state.c02Support = accepted ? acceptActivitySupport(state.c02Support, type) : rejectActivitySupport(state.c02Support, type);
    state.hintsUsed = Math.max(state.hintsUsed || 0, state.c02Support.hintUsed ? 1 : 0);
    state.c02Representation = accepted && type === 'alternative' ? createEasierRepresentation(current) : null;
    persistAdventureInteraction(current, state, `support-${type}`);
    persistAdventureSupport(state.c02Support);
    if (accepted) {
      const text = type === 'hint'
        ? adventureSupportText('hint', current, 'Piensa en grupos iguales y cuenta una cantidad cada vez.')
        : adventureSupportText('alternative', current, 'Mira otra representación del mismo objetivo.');
      const event = type === 'hint' ? 'hint:activity' : 'hint:alternative';
      const audioId = type === 'hint' ? resolveActivitySupportAudioId(current, 'hint') : 'adv_retry_06';
      guide.speakInstruction(text, { event, audioId, editorialOnly: true, activity: current, returnState: GUIDE_STATES.PENSANDO });
    }
    renderAdventureView();
  }

  function renderC02Support(container, current, answerState) {
    if (!container || !current || current.optional) return;
    const planned = chooseActivitySupport(answerState.c02Support);
    if (planned.type === 'hint') {
      const offer = document.createElement('div'); offer.className = 'c02-support-offer'; offer.setAttribute('role', 'status'); offer.setAttribute('aria-live', 'polite');
      const text = document.createElement('p'); text.textContent = adventureText('adventure.support.hint.offer', {}, 'Podemos mirar una pista para seguir pensando. Tú decides.');
      const use = document.createElement('button'); use.type = 'button'; use.className = 'btn btn-secondary'; use.id = 'btn-adventure-c02-hint'; use.textContent = adventureText('adventure.support.hint.action', {}, 'Ver pista'); use.setAttribute('aria-label', adventureText('adventure.support.hint.aria', {}, 'Ver pista voluntaria')); use.addEventListener('click', () => handleAdventureSupport('hint', true));
      const keep = document.createElement('button'); keep.type = 'button'; keep.className = 'btn btn-link'; keep.id = 'btn-adventure-c02-hint-reject'; keep.textContent = adventureText('adventure.support.keep.action', {}, 'Seguir con este ejercicio'); keep.addEventListener('click', () => handleAdventureSupport('hint', false));
      offer.append(text, use, keep); container.append(offer);
    } else if (planned.type === 'alternative') {
      if (!createEasierRepresentation(current)) return;
      const offer = document.createElement('div'); offer.className = 'c02-support-offer'; offer.setAttribute('role', 'status'); offer.setAttribute('aria-live', 'polite');
      const text = document.createElement('p'); text.textContent = adventureText('adventure.support.alternative.offer', {}, 'Podemos probar otra representación del mismo objetivo. Tú decides.');
      const use = document.createElement('button'); use.type = 'button'; use.className = 'btn btn-secondary'; use.id = 'btn-adventure-c02-alternative'; use.textContent = adventureText('adventure.support.alternative.action', {}, 'Probar otra representación'); use.setAttribute('aria-label', adventureText('adventure.support.alternative.aria', {}, 'Probar una representación más fácil')); use.addEventListener('click', () => handleAdventureSupport('alternative', true));
      const keep = document.createElement('button'); keep.type = 'button'; keep.className = 'btn btn-link'; keep.textContent = adventureText('adventure.support.keep.action', {}, 'Seguir con este ejercicio'); keep.addEventListener('click', () => handleAdventureSupport('alternative', false));
      offer.append(text, use, keep); container.append(offer);
    }
    if (answerState.c02Support.hintUsed) {
      const hint = document.createElement('p'); hint.className = 'c02-hint'; hint.setAttribute('role', 'status'); hint.setAttribute('aria-live', 'polite'); hint.textContent = adventureSupportText('hint', current, 'Piensa en grupos iguales y cuenta una cantidad cada vez.'); container.append(hint);
    }
    if (answerState.c02Support.alternativeSelected) {
      const representation = createEasierRepresentation(current);
      if (!representation) return;
      const easy = document.createElement('div'); easy.className = 'c02-alternative c02-easier-representation'; easy.dataset.family = representation.family; easy.dataset.objective = representation.objective || ''; easy.setAttribute('role', 'status'); easy.setAttribute('aria-live', 'polite');
      const label = document.createElement('p');
      const groups = document.createElement('div'); groups.className = 'c02-easier-groups'; groups.setAttribute('aria-label', adventureText('adventure.support.alternative.aria.objective', { objective: representation.objective || adventureText('adventure.support.alternative.objective.default', {}, 'este objetivo') }, `Representación alternativa de ${representation.objective || 'este objetivo'}`));
      if (representation.family === 'series-conteo' || representation.family === 'patrones') {
        label.textContent = adventureSupportText('alternative', current, representation.family === 'series-conteo' ? 'Mira los saltos iguales de la serie.' : 'Mira los términos y busca la regla que se repite.');
        representation.terms.forEach((term, index) => { const item = document.createElement('span'); item.className = 'c02-easier-group'; item.dataset.term = String(index + 1); item.textContent = term === null ? '?' : String(term); groups.append(item); });
      } else if (representation.family === 'memoria-asociacion') {
        label.textContent = adventureSupportText('alternative', current, 'Mira las parejas relacionadas y vuelve a intentarlo.');
        representation.pairs.forEach((pair) => { const group = document.createElement('span'); group.className = 'c02-easier-group'; group.dataset.pair = pair.pairId; group.textContent = pair.cards.map((card) => card.text).join(' · '); groups.append(group); });
      } else {
        label.textContent = adventureText('adventure.support.alternative.text', { groups: representation.groups, value: representation.groupSize }, 'Mira {groups} grupos iguales de {value}.');
        representation.visualGroups.forEach((items, index) => { const group = document.createElement('span'); group.className = 'c02-easier-group'; group.dataset.group = String(index + 1); group.textContent = items.join(' '); groups.append(group); });
      }
      easy.append(label, groups); container.append(easy);
    }
  }

  function currentAdventureActivity() {
    const session = sessionRecovery.current;
    return session?.plan.activities[session.state.activityIndex] || null;
  }

  function persistAdventureEvidence(activity, answerState, result = null) {
    const session = sessionRecovery.current;
    if (!session || isOptionalAdventureActivity(activity) || !isConnectedAdventureActivity(activity, session.plan.version)) return;
    const evaluable = !['agrupaciones', 'sumas-repetidas', 'patrones', 'memoria-asociacion'].includes(activity.family);
    const representationMode = activity.payload?.representation?.mode;
    const representationHelped = answerState?.c02Support?.assisted === true
      || answerState?.hintShown === true
      || answerState?.hintsUsed > 0
      || (typeof representationMode === 'string' && representationMode !== 'none');
    const activityId = activity.id;
    const attempt = (session.state.evidence || []).filter((item) => item?.cycleId === session.plan.cycleId && item?.activityId === activityId).length + 1;
    const correct = result?.correct === true || answerState?.status === 'correct';
    const firstAttemptCorrect = typeof result?.firstAttemptCorrect === 'boolean' ? result.firstAttemptCorrect : correct;
    const evidence = recordAdventureEvidence(session.state.evidence || [], {
      id: `${session.plan.cycleId}:${activityId}:${attempt}`, activity, activityId, objective: activity.objective, cycleId: session.plan.cycleId,
      attempt, correct, firstAttemptCorrect,
      hintsUsed: answerState?.hintsUsed || 0, assisted: answerState?.c02Support?.assisted === true,
      representation: { mode: answerState?.c02Representation?.mode || activity.payload?.representation?.mode || 'none', helped: representationHelped },
      representationHelped, format: activity.family, evaluable, result: correct ? 'correct' : 'incorrect'
    });
    sessionRecovery.transition(session.state.phase, { evidence });
  }

  function appendB10Support(container, payload, answerState) {
    if (!container) return;
    const current = currentAdventureActivity();
    const isB10Payload = payload?.b10Version === 'b10.grade-policy.v1';
    if (!isB10Payload && !isOptionalAdventureActivity(current)) return;

    const appendOptionalChallengeHelp = (support) => {
      if (!isOptionalAdventureActivity(current)) return;
      const help = document.createElement('button');
      help.type = 'button'; help.id = 'btn-adventure-challenge-help'; help.className = 'btn btn-secondary';
      help.textContent = adventureText('adventure.challenge.help.action', {}, 'Pedir ayuda'); help.setAttribute('aria-label', adventureText('adventure.challenge.help.aria', {}, 'Pedir ayuda para el reto opcional'));
      help.addEventListener('click', () => {
        adventureChallengeHelp.add(current.id);
        const state = getAdventureAnswerState(current);
        state.challengeHelpShown = true;
        persistAdventureInteraction(current, state, 'challenge-help');
        renderAdventureView();
        guide.speakInstruction(adventureText('adventure.challenge.help.text', {}, 'Puedes mirar la operación y probar una respuesta. Si quieres, también puedes omitir el reto.'), {
          event: 'challenge:help',
          editorialOnly: true,
          activity: current,
          returnState: GUIDE_STATES.NORMAL
        });
      });
      support.append(help);
      if (adventureChallengeHelp.has(current.id) || answerState?.challengeHelpShown === true) {
        const helpText = document.createElement('p'); helpText.className = 'adventure-challenge-help';
        helpText.setAttribute('role', 'status'); helpText.textContent = adventureText('adventure.challenge.help.text', {}, 'Puedes mirar la operación y probar una respuesta. Si quieres, también puedes omitir el reto.');
        support.append(helpText);
      }
    };

    if (!isB10Payload) {
      const support = document.createElement('div');
      support.className = 'b10-support';
      appendOptionalChallengeHelp(support);
      container.append(support);
      return;
    }
    container.dataset.b10Grade = payload.grade;
    container.dataset.b10Representation = payload.representation?.mode || 'none';
    container.dataset.b10HintAvailable = String(payload.hintAvailable === true);
    container.dataset.b10Distractors = String(payload.distractors?.length || 0);
    const support = document.createElement('div');
    support.className = 'b10-support';
    support.dataset.b10Support = payload.representation?.mode || 'none';
    const status = document.createElement('p');
    status.className = 'adventure-guidance';
    status.textContent = `${b10Text('b10_grade_label', { grade: localizedGrade(payload.grade) }, 'Grado: {grade}.')} ${b10Text(payload.guidanceKey, {}, payload.guidance || '')}`;
    support.append(status);
    const representation = document.createElement('p');
    representation.className = 'b10-representation-status';
    representation.setAttribute('aria-live', 'polite');
    representation.textContent = payload.representation?.visible
      ? (payload.representation.mode === 'complete' ? b10Text('b10_representation_complete', {}, 'Representación visible completa.') : b10Text('b10_representation_incomplete', {}, 'Representación visible incompleta.'))
      : b10Text('b10_no_representation', {}, 'Sin representación ni pista inicial.');
    support.append(representation);
    if (payload.representation?.mode !== 'none' && Array.isArray(payload.representation?.items)) {
      const visual = document.createElement('div');
      visual.className = 'b10-representation-visual';
      visual.setAttribute('role', 'img');
      visual.setAttribute('aria-label', b10Text('b10_groups_aria', {}, 'Representación matemática de grupos'));
      visual.textContent = payload.representation.items.map((items, index) => adventureText('adventure.b10.group.item', { index: index + 1, items }, `Grupo ${index + 1}: ${items}`)).join(' · ');
      support.append(visual);
    }
    if (payload.representation?.mode === 'none') {
      // Solo se retira el apoyo visual opcional. La consigna, operandos y
      // representación dirigida siguen visibles para que la actividad sea resoluble.
      container.querySelectorAll('.math-relation-box').forEach((node) => { node.hidden = true; });
    }
    if (payload.hintAvailable) {
      const hint = document.createElement('button');
      hint.type = 'button'; hint.className = 'btn btn-secondary'; hint.dataset.b10Hint = 'true';
      hint.textContent = b10Text('b10_hint_button', {}, 'Pedir pista'); hint.setAttribute('aria-label', b10Text('b10_hint_aria', {}, 'Pedir pista voluntaria'));
      hint.disabled = answerState?.status === 'correct';
      hint.addEventListener('click', () => {
        answerState.hintShown = true;
        answerState.hintsUsed = (answerState.hintsUsed || 0) + 1;
        persistAdventureInteraction(current, answerState, 'b10-hint');
        renderAdventureView();
        const hintText = b10Text(payload.hintTextKey, { groups: payload.representation?.groups, value: payload.representation?.groupSize }, payload.hintText || adventureText('adventure.b10.hint.fallback', {}, 'Puedes mirar una representación de apoyo.'));
        guide.speakInstruction(hintText, {
          event: 'hint:activity',
          audioId: resolveActivitySupportAudioId(current, 'hint'),
          editorialOnly: true,
          activity: current,
          returnState: GUIDE_STATES.PENSANDO
        });
      });
      support.append(hint);
    }
    appendOptionalChallengeHelp(support);
    if (answerState?.hintShown) {
      const hintText = document.createElement('p'); hintText.className = 'b10-hint'; hintText.dataset.b10HintShown = 'true'; hintText.textContent = b10Text(payload.hintTextKey, { groups: payload.representation?.groups, value: payload.representation?.groupSize }, payload.hintText || adventureText('adventure.b10.hint.fallback', {}, 'Puedes mirar una representación de apoyo.')); support.append(hintText);
    }
    if (payload.grade === 'exploración visual' && Array.isArray(payload.distractors) && payload.distractors.length > 0) {
      const distractors = document.createElement('div');
      distractors.className = 'b10-distractors';
      distractors.setAttribute('role', 'group');
      distractors.setAttribute('aria-label', adventureText('adventure.b10.distractors.aria', {}, 'Opciones para explorar'));
      payload.distractors.forEach((value) => {
        const option = document.createElement('span');
        option.className = 'b10-distractor';
        option.textContent = String(value);
        option.setAttribute('aria-label', adventureText('adventure.b10.distractor.aria', { value }, `Opción ${value}`));
        distractors.append(option);
      });
      support.append(distractors);
    }
    container.append(support);
  }

  function checkAdventureGrouping() {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    if (!isGroupingActivity(current)) return false;
    const state = getAdventureAnswerState(current);
    if (state.status === 'correct') return true;
    state.status = isGroupingStateValid(state) ? 'correct' : 'error';
    state.accepted = state.status === 'correct';
    updateAdventureSupportAfterAnswer(current, { correct: state.status === 'correct' });
    persistAdventureInteraction(current, state, 'check');
    persistAdventureEvidence(current, state, { correct: state.status === 'correct' });
    renderAdventureView();
    speakAdventureFeedback(state.status === 'correct', current);
    return state.status === 'correct';
  }

  function checkAdventureRepeatedSum(value = null) {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    if (!isRepeatedSumActivity(current)) return false;
    const state = getAdventureAnswerState(current);
    if (state.status === 'correct') return true;
    if (value !== null) state.selected = Number(value);
    const result = evaluateRepeatedSumVariant(current.payload, state);
    state.status = result.correct ? 'correct' : 'error';
    state.accepted = result.correct;
    updateAdventureSupportAfterAnswer(current, result);
    persistAdventureInteraction(current, state, 'check');
    persistAdventureEvidence(current, state, result);
    renderAdventureView();
    speakAdventureFeedback(result.correct, current);
    return result.correct;
  }

  function addAdventureRepeatedSumTerm(value) {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    const state = getAdventureAnswerState(current);
    if (!isRepeatedSumActivity(current) || current.payload.variant !== 'construir' || state.status === 'correct' || state.terms.length >= current.payload.groups) return false;
    state.terms.push(Number(value)); persistAdventureInteraction(current, state, 'repeated-sum-add'); renderAdventureView(); return true;
  }

  function answerAdventure(value) {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    const state = getAdventureAnswerState(current);
    const result = isPatternActivity(current)
      ? evaluatePatternAction(current.payload, typeof value === 'string' ? { rule: value } : { value })
      : isMultiplicationRepresentationActivity(current)
      ? evaluateMultiplicationRepresentation(current, value, session?.plan?.version)
      : isSeriesActivity(current)
      ? evaluateSeriesAnswer(current, state, value)
      : evaluateProductAnswer(current, value, session?.plan?.version);
    if (!result.applicable) return false;
    const signal = resolveLearningEvent(learningMoment('answer', state.status), {type:'choose-answer', value}, () => result.correct);
    if (!signal) return false;
    state.selected = typeof value === 'string' ? value : (Number.isFinite(Number(value)) ? Number(value) : state.selected);
    if (!result.correct) state.hadError = true;
    state.status = signal.status === 'correct' ? 'correct' : 'error';
    const attemptResult = { ...result, firstAttemptCorrect: result.correct && state.hadError !== true };
    updateAdventureSupportAfterAnswer(current, attemptResult);
    persistAdventureInteraction(current, state, 'check');
    persistAdventureEvidence(current, state, attemptResult);
    if (result.correct) {
      recordTabla1MultiplicationCoverage(contextStorage, appleNamespace(), current, attemptResult);
    }
    renderAdventureView();
    speakAdventureFeedback(state.status === 'correct', current);
    if (isSeriesActivity(current)) {
      const selector = current.payload.direction === 'descendente'
        ? `[data-series-index="${state.selected ?? 0}"]`
        : `[data-series-answer="${state.selected}"]`;
      document.querySelector(selector)?.focus();
    }
    return state.status === 'correct';
  }

  function moveAdventureSeriesTerm(index, delta) {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    if (!isSeriesActivity(current) || current.payload.direction !== 'descendente') return false;
    const state = getAdventureAnswerState(current);
    if (state.status === 'correct') return false;
    const moved = moveSeriesTerm(state, Number(index), Number(delta));
    if (moved) {
      persistAdventureInteraction(current, state, 'series-move');
      renderAdventureView();
      document.querySelector(`[data-series-index="${state.selected}"]`)?.focus();
    }
    return moved;
  }

  function moveAdventureSeriesTermTo(from, to) {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    if (!isSeriesActivity(current) || current.payload.direction !== 'descendente') return false;
    const state = getAdventureAnswerState(current);
    if (state.status === 'correct') return false;
    const source = Number(from); const target = Number(to);
    if (!Number.isInteger(source) || !Number.isInteger(target) || source === target) return false;
    const direction = source < target ? 1 : -1;
    for (let index = source; index !== target; index += direction) moveSeriesTerm(state, index, direction);
    persistAdventureInteraction(current, state, 'series-move-to');
    renderAdventureView();
    document.querySelector(`[data-series-index="${target}"]`)?.focus();
    return true;
  }

  function selectAdventureMemoryCard(cardId) {
    const session = sessionRecovery.current;
    const current = session?.plan.activities[session.state.activityIndex];
    if (!isMemoryActivity(current)) return false;
    const state = getAdventureAnswerState(current);
    const result = selectMemoryCard(current.payload, state, cardId);
    if (!result.applicable) return false;
    if (result.complete) updateAdventureSupportAfterAnswer(current, { correct: result.compatible === true });
    if (result.complete && state.status === 'correct') {
      persistAdventureEvidence(current, state, {
        correct: true,
        firstAttemptCorrect: state.firstAttemptCorrect !== false,
        attempt: 1
      });
    }
    persistAdventureInteraction(current, state, 'memory-select');
    renderAdventureView();
    if (result.complete) {
      speakAdventureFeedback(result.compatible === true, current);
    }
    document.querySelector(`[data-memory-card="${cardId}"]`)?.focus();
    return result;
  }

  function renderAdventureView() {
    const session = sessionRecovery.current;
    const phaseLabel = document.getElementById('adventure-phase-label');
    const activity = document.getElementById('adventure-activity');
    const skip = document.getElementById('btn-adventure-skip');
    const current = session?.plan.activities[session.state.activityIndex];
    if (phaseLabel) phaseLabel.textContent = adventurePhaseLabel(session?.state.phase);
    const answerState = getAdventureAnswerState(current);
    const earlyFactor = earlyAppleFactor(current);
    const earlyQuestion = isEarlyAppleQuestion(current);
    const seriesFactor = current?.payload?.seriesAfter;
    const showAppleSeries = earlyQuestion && seriesFactor !== 10 && appleSeries(seriesFactor) && answerState?.mmSeries;
    const reviewing = earlyQuestion ? appleReviewQuestion(answerState?.mmReview) : null;
    const lesson = basketLesson(current, answerState);
    if (!earlyQuestion || showAppleSeries) openAppleQuestion = null;
    const cleanApple = Boolean(earlyFactor || earlyQuestion);
    const view = document.getElementById('view-aventura');
    view?.classList.toggle('mm-clean', cleanApple);
    view?.setAttribute('aria-labelledby', cleanApple && !answerState?.recoveryInvalid ? 'mm-instruction' : 'heading-aventura');
    if (activity) {
      activity.replaceChildren();
      if (!current) activity.textContent = adventureText('adventure.empty', {}, 'Preparamos una aventura nueva.');
      else if (answerState?.recoveryInvalid) {
        activity.dataset.safeExit = 'true';
        const message = document.createElement('p');
        message.textContent = adventureText('adventure.recovery.invalid', {}, 'No pudimos continuar esta actividad con seguridad. Conservamos tu plan y tu progreso válido.');
        const safeStart = document.createElement('button');
        safeStart.type = 'button'; safeStart.id = 'btn-adventure-safe-start'; safeStart.className = 'btn btn-secondary';
        safeStart.textContent = adventureText('adventure.recovery.safe', {}, 'Iniciar actividad segura');
        safeStart.addEventListener('click', startSafeAdventureActivity);
        activity.append(message, safeStart);
      } else if (showAppleSeries) {
        activity.append(renderAppleSeries({
          factor: seriesFactor, direction: current.payload.seriesDirection, state: answerState.mmSeries, t: earlyAppleText,
          change: (digit) => changeAppleSeries(current, answerState, digit)
        }));
      } else if (lesson) {
        activity.append(renderAppleExplanation(lesson, earlyAppleText));
      } else if (isProductActivity(current, session?.plan?.version)) {
        const isMundoManzana = current.table === 1 && current.payload?.world === 'mundo-manzana';
        const question = reviewing || current.payload;
        const shown = reviewing ? answerState.mmReview : answerState;
        const prompt = document.createElement('p');
        prompt.className = 'adventure-prompt';
        if (earlyQuestion) { prompt.id = 'mm-instruction'; prompt.tabIndex = -1; }
        prompt.textContent = isMundoManzana
          ? (reviewing ? earlyAppleText('reviewprompt') : adventureText('adventure.tabla1.practice.prompt', {}, 'Elige la respuesta'))
          : adventureText('adventure.multiplication.prompt', { a: question.a, b: question.b }, `Resuelve ${question.expression}.`);
        const operation = document.createElement('p');
        operation.className = 'adventure-operation';
        operation.textContent = earlyQuestion && shown.status === 'correct'
          ? `${question.expression} = ${question.product}` : question.expression;
        const options = document.createElement('div');
        options.className = 'options-grid adventure-options';
        options.setAttribute('role', 'group');
        options.setAttribute('aria-label', adventureText('adventure.multiplication.options', {}, 'Opciones de respuesta'));
        const questionKey = reviewing ? current.id + ':review:' + shown.index : current.id;
        if (earlyQuestion && openAppleQuestion !== questionKey) {
          const { expression, product } = question;
          shown.mmOrder = freshAppleChoices(product, shown.mmOrder ?? lastAppleChoices.get(expression));
          openAppleQuestion = questionKey;
          lastAppleChoices.set(expression, shown.mmOrder);
          const saved = session.state.activityStates ?? {};
          const display = reviewing ? { mmReview: shown } : { mmOrder: shown.mmOrder };
          sessionRecovery.transition(session.state.phase, {
            activityStates: { ...saved, [current.id]: { ...saved[current.id], ...display } }
          });
        }
        const moment = learningMoment('answer', shown.status);
        renderLearningOptions({
          values: earlyQuestion ? shown.mmOrder : current.payload.options, moment,
          label: adventureText('adventure.multiplication.options', {}, 'Opciones de respuesta'),
          dataKey: 'answer', container: options,
          onChoose(value) {
            if (!reviewing) return answerAdventure(value);
            const signal = resolveLearningEvent(moment, { type: 'choose-answer', value }, selected => selected === question.product);
            if (!signal) return;
            shown.selected = signal.value;
            shown.status = signal.status === 'correct' ? 'correct' : 'error';
            shown.attempts = (shown.attempts || 0) + 1;
            persistAdventureInteraction(current, answerState, 'tabla1-review-answer');
            renderAdventureView();
            speakAdventureFeedback(signal.status === 'correct', current);
          },
        });
        const feedback = renderLearningFeedback(moment, {
          retry: adventureText('adventure.multiplication.retry', {}, 'Inténtalo de nuevo.'),
          correct: earlyQuestion ? earlyAppleText('solvedmultiplication')
            : adventureText('adventure.multiplication.correct', {answer: question.product}, '¡Correcto! Puedes continuar.'),
          question: earlyQuestion ? '' : adventureText('adventure.multiplication.pending', {}, 'Elige una respuesta para continuar.'),
        });
        if (isMundoManzana) {
          const scene = document.createElement('div');
          scene.className = 'tabla1-practice-scene' + (earlyQuestion ? ' mm-choice' : '');
          scene.dataset.factor = String(question.b);
          if (reviewing) scene.dataset.reviewAfter = String(seriesFactor);
          const header = renderLearningPrompt(moment, prompt.textContent, {promptElement:prompt});
          const visual = document.createElement('div');
          visual.className = 'tabla1-practice-visual';
          if (!reviewing || (seriesFactor === 10 && shown.status === 'error')) {
            const river = isRiverLayout(question.visualLayout);
            const groups = drawAppleGroups(question.a, question.b, { baskets: question.a > 1 && !river, animal: appleAnimal(question.visualLayout), river });
            groups.setAttribute('aria-hidden', 'true');
            visual.append(groups);
          }
          visual.append(operation);
          scene.append(header);
          if (reviewing && seriesFactor === 10) {
            const goal = document.createElement('div');
            const score = Math.min(shown.order.length, shown.evidence.length + Number(shown.status === 'correct'));
            goal.className = 'mm-final-gift-progress';
            goal.dataset.completed = String(score);
            goal.setAttribute('role', 'status');
            goal.setAttribute('aria-label', earlyAppleText('finalgiftprogress', { score, total: shown.order.length }));
            const gift = document.createElement('span');
            gift.className = 'mm-final-gift';
            gift.textContent = '🎁';
            gift.setAttribute('aria-hidden', 'true');
            goal.append(gift);
            const seals = document.createElement('div');
            seals.className = 'mm-final-seals';
            seals.setAttribute('aria-hidden', 'true');
            for (let i = 0; i < shown.order.length; i += 1) {
              const seal = document.createElement('span');
              seal.textContent = i < score ? '🍎' : '◇';
              seal.classList.toggle('is-complete', i < score);
              if (i === score - 1 && shown.status === 'correct') seal.classList.add('just-completed');
              seals.append(seal);
            }
            goal.append(seals);
            scene.append(goal);
          }
          scene.append(visual, options, feedback);
          activity.append(scene);
        } else {
          activity.append(prompt, operation, options, feedback);
        }
      } else if (isMultiplicationRepresentationActivity(current, session?.plan?.version)) {
        const payload = current.payload;
        const card = document.createElement('div'); card.className = 'adventure-multiplication-representation-card'; card.dataset.template = current.templateId;
        const prompt = document.createElement('p'); prompt.className = 'adventure-prompt';
        prompt.textContent = current.templateId === 'multiplicacion-template-2'
          ? b10Text('b10_multiplication_product_prompt', { product: payload.product }, 'Encuentra la operación que representa {product}.')
          : b10Text('b10_multiplication_groups_prompt', {}, 'Relaciona los grupos con su expresión.');
        const representation = document.createElement('p'); representation.className = 'adventure-operation adventure-groups-representation';
        if (payload.representation?.mode === 'none') {
          representation.hidden = true;
          representation.textContent = '';
        } else {
          representation.textContent = payload.representation?.mode === 'incomplete'
            ? payload.representation.items.map((items, index) => adventureText('adventure.b10.group.item', { index: index + 1, items }, `Grupo ${index + 1}: ${items}`)).join(' · ')
            : adventureText('game.groups', { count: payload.a, size: payload.b }, `${payload.a} grupos de ${payload.b}`);
          representation.setAttribute('aria-label', representation.textContent);
        }
        const guidance = document.createElement('p'); guidance.className = 'adventure-guidance'; guidance.textContent = payload.guidanceKey ? b10Text(payload.guidanceKey, {}, payload.guidance || '') : payload.guidance;
        const options = document.createElement('div'); options.className = 'options-grid adventure-options'; options.setAttribute('role', 'group'); options.setAttribute('aria-label', adventureText('adventure.b07.options.aria', {}, 'Opciones de representación'));
        for (const option of payload.options) {
          const button = document.createElement('button'); button.type = 'button'; button.className = 'btn-option'; button.dataset.b07Option = option.id; button.dataset.answer = option.id;
          button.textContent = option.expression; button.setAttribute('aria-label', adventureText('adventure.b07.option.aria', { expression: option.expression }, `Elegir ${option.expression}`)); button.disabled = answerState.status === 'correct';
          button.addEventListener('click', () => answerAdventure(option.id)); options.append(button);
        }
        const feedback = document.createElement('div'); feedback.className = 'adventure-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
        if (answerState.status === 'error') { feedback.classList.add('feedback-retry'); feedback.textContent = adventureText('adventure.b07.feedback.incorrect', {}, payload.feedback.incorrect); }
        else if (answerState.status === 'correct') { feedback.classList.add('feedback-success'); feedback.textContent = adventureText('adventure.b07.feedback.correct', { expression: `${payload.a} × ${payload.b}`, a: payload.a, b: payload.b }, payload.feedback.correct); }
        else feedback.textContent = adventureText('adventure.b07.accessible.alternative', {}, payload.accessibleAlternative);
        card.append(prompt, representation, guidance, options, feedback); appendB10Support(card, payload, answerState); activity.append(card);
      } else if (isSeriesActivity(current, session?.plan?.version)) {
        const payload = current.payload;
        const operation = document.createElement('p');
        operation.className = 'adventure-operation adventure-series-operation';
        operation.textContent = payload.direction === 'ascendente'
          ? adventureText('adventure.series.prompt.ascending', {}, 'Completa la serie')
          : adventureText('adventure.series.prompt.descending', {}, 'Ordena de mayor a menor');
        const series = document.createElement('div');
        series.className = 'adventure-series';
        series.setAttribute('role', 'group');
        series.setAttribute('aria-label', payload.direction === 'ascendente'
          ? adventureText('adventure.series.aria.ascending', {}, 'Serie para completar')
          : adventureText('adventure.series.aria.descending', {}, 'Términos para ordenar'));
        const seriesState = answerState;
        if (payload.direction === 'ascendente') {
          payload.terms.forEach((term, index) => {
            if (term === null) {
              const options = document.createElement('div');
              options.className = 'options-grid adventure-options';
              options.setAttribute('aria-label', adventureText('adventure.series.options.aria', { position: index + 1 }, `Opciones para la posición ${index + 1}`));
              for (const value of createSeriesOptions(payload)) {
                const button = document.createElement('button');
                button.type = 'button'; button.className = 'btn-option'; button.dataset.seriesAnswer = String(value);
                button.textContent = String(value); button.setAttribute('aria-label', adventureText('adventure.series.option.aria', { value }, `Elegir ${value}`));
                button.disabled = seriesState.status === 'correct';
                button.addEventListener('click', () => answerAdventure(value));
                options.append(button);
              }
              series.append(options);
            } else {
              const termNode = document.createElement('span');
              termNode.className = 'adventure-series-term'; termNode.textContent = String(term);
              termNode.setAttribute('aria-label', adventureText('adventure.series.term.aria', { position: index + 1, term }, `Término ${index + 1}: ${term}`));
              series.append(termNode);
            }
          });
        } else {
          seriesState.terms.forEach((term, index) => {
            const item = document.createElement('div'); item.className = 'adventure-series-item';
            const termButton = document.createElement('button'); termButton.type = 'button'; termButton.className = 'adventure-series-term';
            termButton.textContent = String(term); termButton.dataset.seriesIndex = String(index);
            termButton.setAttribute('aria-label', adventureText('adventure.series.orderterm.aria', { term, position: index + 1 }, `Término ${term} en posición ${index + 1}`));
            termButton.setAttribute('aria-pressed', String(seriesState.selected === index));
            termButton.addEventListener('click', () => { seriesState.selected = index; persistAdventureInteraction(current, seriesState, 'series-select'); renderAdventureView(); document.querySelector(`[data-series-index="${index}"]`)?.focus(); });
            termButton.addEventListener('keydown', (event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault(); moveAdventureSeriesTerm(index, event.key === 'ArrowLeft' ? -1 : 1);
              }
            });
            const controls = document.createElement('span'); controls.className = 'adventure-series-controls';
            for (const [key, fallbackLabel, delta] of [['adventure.series.move.left', 'Mover a la izquierda: {term}', -1], ['adventure.series.move.right', 'Mover a la derecha: {term}', 1]]) {
              const control = document.createElement('button'); control.type = 'button'; control.className = 'btn btn-secondary btn-series-move';
              control.textContent = delta < 0 ? '←' : '→'; control.setAttribute('aria-label', adventureText(key, { term }, fallbackLabel.replace('{term}', String(term))));
              control.disabled = seriesState.status === 'correct' || index + delta < 0 || index + delta >= seriesState.terms.length;
              control.addEventListener('click', () => moveAdventureSeriesTerm(index, delta)); controls.append(control);
            }
            item.append(termButton, controls); series.append(item);
          });
          attachPointerDrag(series, {
            sourceSelector: '[data-series-index]', targetSelector: '[data-series-index]',
            onDrop: (source, target) => moveAdventureSeriesTermTo(Number(source.dataset.seriesIndex), Number(target.dataset.seriesIndex))
          });
        }
        if (payload.direction === 'descendente') {
          const check = document.createElement('button'); check.type = 'button'; check.className = 'btn btn-primary adventure-series-check';
          check.textContent = adventureText('adventure.series.check', {}, 'Comprobar serie'); check.disabled = seriesState.status === 'correct';
          check.addEventListener('click', () => answerAdventure(null));
          series.append(check);
        }
        const feedback = document.createElement('div'); feedback.className = 'adventure-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
        if (seriesState.status === 'error') { feedback.classList.add('feedback-retry'); feedback.textContent = adventureText('adventure.series.retry', {}, 'Aún no. Conservamos tu intento para que puedas corregirlo.'); }
        else if (seriesState.status === 'correct') { feedback.classList.add('feedback-success'); feedback.textContent = adventureText('adventure.series.correct', {}, '¡Correcto! Puedes continuar.'); }
        else feedback.textContent = adventureText('adventure.series.pending', {}, 'Completa o ordena la serie y compruébala.');
        activity.append(operation, series, feedback);
      } else if (isPatternActivity(current)) {
        const payload = current.payload;
        const pattern = document.createElement('div'); pattern.className = 'adventure-pattern-card'; pattern.dataset.variant = payload.variant;
        const prompt = document.createElement('p'); prompt.className = 'adventure-prompt';
        prompt.textContent = payload.variant === 'recognize-rule'
          ? adventureText('adventure.patterns.prompt.rule', {}, '¿Qué regla sigue el patrón?')
          : payload.variant === 'continue-pattern'
            ? adventureText('adventure.patterns.prompt.continue', {}, 'Continúa el patrón.')
            : adventureText('adventure.patterns.prompt.gap', {}, 'Completa el hueco interior.');
        const representation = document.createElement('p'); representation.className = 'adventure-operation adventure-pattern-sequence';
        representation.setAttribute('aria-label', adventureText('adventure.patterns.aria', {}, 'Patrón matemático'));
        representation.textContent = payload.terms.map((term) => term === null ? '□' : String(term)).join(', ');
        const options = document.createElement('div'); options.className = 'options-grid adventure-options'; options.setAttribute('role', 'group');
        options.setAttribute('aria-label', payload.variant === 'recognize-rule'
          ? adventureText('adventure.patterns.options.rule', {}, 'Reglas posibles')
          : adventureText('adventure.patterns.options.term', {}, 'Términos posibles'));
        const values = payload.variant === 'recognize-rule' ? payload.options : [payload.answer, payload.answer - payload.step, payload.answer + payload.step].filter((value, index, list) => Number.isInteger(value) && value >= 1 && value <= 100 && list.indexOf(value) === index);
        for (const value of values) {
          const button = document.createElement('button'); button.type = 'button'; button.className = 'btn-option';
          if (payload.variant === 'recognize-rule') button.dataset.patternRule = value; else button.dataset.patternAnswer = String(value);
          button.textContent = String(value); button.setAttribute('aria-label', payload.variant === 'recognize-rule'
            ? adventureText('adventure.patterns.option.rule', { value }, `Elegir regla ${value}`)
            : adventureText('adventure.patterns.option.term', { value }, `Elegir término ${value}`));
          button.disabled = answerState.status === 'correct'; button.addEventListener('click', () => answerAdventure(value)); options.append(button);
        }
        const feedback = document.createElement('div'); feedback.className = 'adventure-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
        if (answerState.status === 'error') { feedback.classList.add('feedback-retry'); feedback.textContent = adventureText('adventure.patterns.retry', {}, 'Aún no. Conservamos el patrón para que puedas corregirlo.'); }
        else if (answerState.status === 'correct') {
          feedback.classList.add('feedback-success');
          feedback.textContent = payload.variant === 'recognize-rule'
            ? adventureText('adventure.patterns.correct.rule', { rule: payload.rule }, `¡Correcto! La regla es ${payload.rule}.`)
            : adventureText('adventure.patterns.correct.step', { step: payload.step }, `¡Correcto! Cada término aumenta ${payload.step}.`);
        }
        else feedback.textContent = adventureText('adventure.patterns.pending', {}, 'Elige una opción para continuar.');
        pattern.append(prompt, representation, options, feedback); activity.append(pattern);
      } else if (isRepeatedSumActivity(current)) {
        const payload = current.payload;
        const repeated = document.createElement('div'); repeated.className = 'adventure-repeated-sum-card'; repeated.dataset.variant = payload.variant;
        const heading = document.createElement('p'); heading.className = 'adventure-prompt';
        heading.textContent = payload.variant === 'completar'
          ? adventureText('adventure.repeatedsum.prompt.complete', {}, 'Completa el sumando que falta.')
          : payload.variant === 'construir'
            ? adventureText('adventure.repeatedsum.prompt.build', { groups: payload.groups }, `Construye una suma con ${payload.groups} términos iguales.`)
            : adventureText('adventure.repeatedsum.prompt.match', {}, 'Asocia la suma repetida con su producto.');
        repeated.append(heading);
        const representation = document.createElement('p'); representation.className = 'adventure-operation';
        const terms = Array.isArray(payload.terms) ? payload.terms : Array.from({ length: payload.groups }, () => payload.value);
        if (payload.variant === 'construir') {
          representation.textContent = answerState.terms.length > 0
            ? `${answerState.terms.join(' + ')} = ${payload.total}`
            : adventureText('adventure.repeatedsum.build.target', { groups: payload.groups, total: payload.total }, `Construye una suma de ${payload.groups} términos iguales que dé ${payload.total}.`);
        } else {
          const visibleTerms = terms.map((term) => term === null ? '___' : term).join(' + ');
          representation.textContent = `${visibleTerms} = ${payload.total}`;
        }
        repeated.append(representation);
        const options = document.createElement('div'); options.className = 'options-grid adventure-options'; options.setAttribute('role', 'group'); options.setAttribute('aria-label', adventureText('adventure.repeatedsum.options.aria', {}, 'Opciones de suma repetida'));
        if (payload.variant === 'construir') {
          payload.options.forEach((value) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'btn btn-option'; button.dataset.repeatedSumTerm = String(value); button.textContent = adventureText('adventure.repeatedsum.add', { value }, `Añadir ${value}`); button.disabled = answerState.status === 'correct' || answerState.terms.length >= payload.groups; button.addEventListener('click', () => addAdventureRepeatedSumTerm(value)); options.append(button); });
          const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'btn btn-secondary'; remove.textContent = adventureText('adventure.repeatedsum.remove', {}, 'Quitar último'); remove.disabled = answerState.status === 'correct' || !answerState.terms.length; remove.addEventListener('click', () => { answerState.terms.pop(); persistAdventureInteraction(current, answerState, 'repeated-sum-remove'); renderAdventureView(); }); options.append(remove);
        } else {
          const values = payload.variant === 'completar' ? payload.options : payload.productOptions;
          values.forEach((value) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'btn btn-option'; button.dataset.repeatedSumAnswer = String(value); button.textContent = String(value); button.setAttribute('aria-label', adventureText('adventure.series.option.aria', { value }, `Elegir ${value}`)); button.disabled = answerState.status === 'correct'; button.addEventListener('click', () => checkAdventureRepeatedSum(value)); options.append(button); });
        }
        repeated.append(options); activity.append(repeated);
        if (payload.variant === 'construir') { const check = document.createElement('button'); check.type = 'button'; check.id = 'adventure-repeated-sum-check'; check.className = 'btn btn-primary'; check.textContent = adventureText('adventure.repeatedsum.check', {}, 'Comprobar suma'); check.disabled = answerState.status === 'correct'; check.addEventListener('click', () => checkAdventureRepeatedSum()); activity.append(check); }
        const feedback = document.createElement('div'); feedback.className = 'adventure-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
        if (answerState.status === 'error') {
          feedback.classList.add('feedback-retry');
          feedback.textContent = payload.variant === 'construir'
            ? adventureText('adventure.repeatedsum.retry.build', { groups: payload.groups, value: payload.value }, `Necesitas ${payload.groups} términos iguales de ${payload.value}.`)
            : adventureText('adventure.repeatedsum.retry.other', {}, 'Aún no. Conservamos tu representación para que puedas corregirla.');
        } else if (answerState.status === 'correct') {
          feedback.classList.add('feedback-success');
          const sumString = Array.from({ length: payload.groups }, () => payload.value).join(' + ');
          const localizedExplanation = adventureText('adventure.repeatedsum.explanation', { groups: payload.groups, value: payload.value, sum: sumString, total: payload.total }, payload.explanation);
          feedback.textContent = adventureText('adventure.repeatedsum.correct', { explanation: localizedExplanation }, `¡Correcto! ${payload.explanation}`);
        }
        else feedback.textContent = adventureText('adventure.repeatedsum.pending', {}, 'Elige o construye la representación y compruébala.');
        appendB10Support(repeated, payload, answerState);
        activity.append(feedback);
      } else if (isGroupingActivity(current)) {
        const grouping = document.createElement('div'); grouping.className = 'adventure-grouping-card'; grouping.dataset.variant = current.payload.variant;
        const groupingState = answerState;
        renderGroupingPractice(grouping, groupingState, {
          idPrefix: 'adventure-grouping',
          fixedGroupCount: true,
          t: (key, params, fallback) => adventureText(key, params, fallback),
          onAction: (next) => { Object.assign(groupingState, next); persistAdventureInteraction(current, groupingState, 'partial'); renderAdventureView(); },
          onDrag: (next) => { Object.assign(groupingState, next); persistAdventureInteraction(current, groupingState, 'partial'); renderAdventureView(); }
        });
        const check = document.createElement('button'); check.type = 'button'; check.id = 'adventure-grouping-check'; check.className = 'btn btn-primary'; check.textContent = adventureText('adventure.grouping.check', {}, 'Comprobar agrupación'); check.disabled = groupingState.status === 'correct'; check.addEventListener('click', checkAdventureGrouping);
        const feedback = document.createElement('div'); feedback.className = 'adventure-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
        if (groupingState.status === 'error') { feedback.classList.add('feedback-retry'); feedback.textContent = adventureText('adventure.grouping.retry', {}, 'Los grupos deben ser iguales. Conservamos tus elementos para que puedas corregirlos.'); }
        else if (groupingState.status === 'correct') { feedback.classList.add('feedback-success'); feedback.textContent = adventureText('adventure.grouping.correct', { product: current.payload.product }, `¡Correcto! Hay ${current.payload.product} elementos. Puedes continuar.`); }
        else feedback.textContent = current.payload.variant === 'redistribuir'
          ? adventureText('adventure.grouping.pending.redistribute', {}, 'Traslada elementos sin cambiar el total.')
          : adventureText('adventure.grouping.pending.default', {}, 'Puedes probar sin afectar tus estrellas.');
        appendB10Support(grouping, current.payload, answerState);
        activity.append(grouping, check, feedback);
      } else if (isMemoryActivity(current)) {
        const payload = current.payload;
        const memory = document.createElement('div'); memory.className = 'adventure-memory-card';
        memory.dataset.relation = payload.relation; memory.dataset.grade = payload.grade;
        const heading = document.createElement('p'); heading.className = 'adventure-prompt';
        heading.textContent = adventureText('adventure.memory.heading', { relation: payload.relation, grade: localizedGrade(payload.grade), paircount: payload.pairCount }, `Memoria/asociación · Relación: ${payload.relation} · Grado: ${payload.grade} · ${payload.pairCount} pares`);
        const instruction = document.createElement('p'); instruction.className = 'adventure-memory-instruction';
        instruction.textContent = adventureText('adventure.memory.instruction', {}, 'Elige dos tarjetas para descubrir si forman pareja.');
        const grid = document.createElement('div'); grid.className = 'adventure-memory-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', adventureText('adventure.memory.grid.aria', {}, 'Tarjetas de memoria'));
        for (const card of payload.cards) {
          const button = document.createElement('button'); button.type = 'button'; button.className = 'btn adventure-memory-tile'; button.dataset.memoryCard = card.id;
          const status = answerState.cards[card.id];
          button.textContent = status === 'hidden' ? adventureText('adventure.memory.card.hidden', {}, 'Tarjeta oculta') : card.text;
          button.setAttribute('aria-label', status === 'hidden'
            ? adventureText('adventure.memory.card.hiddenaria', { position: card.position + 1 }, `Tarjeta oculta ${card.position + 1}`)
            : adventureText('adventure.memory.card.revealedaria', { text: card.text }, `Tarjeta ${card.text}`));
          button.setAttribute('aria-pressed', String(status !== 'hidden'));
          button.disabled = status === 'resolved' || answerState.selected.length >= 2;
          if (status === 'revealed') button.classList.add('is-revealed');
          if (status === 'resolved') { button.classList.add('is-resolved'); button.disabled = true; }
          button.addEventListener('click', () => selectAdventureMemoryCard(card.id)); grid.append(button);
        }
        const feedback = document.createElement('div'); feedback.className = 'adventure-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
        if (answerState.lastAttempt?.compatible === false) { feedback.classList.add('feedback-retry'); feedback.textContent = adventureText('adventure.memory.retry', {}, 'No forman pareja. Las tarjetas vuelven a estar disponibles.'); }
        else if (answerState.status === 'correct') { feedback.classList.add('feedback-success'); feedback.textContent = adventureText('adventure.memory.correct', {}, '¡Encontraste todas las parejas! Puedes continuar.'); }
        else if (answerState.lastAttempt?.compatible === true) { feedback.classList.add('feedback-success'); feedback.textContent = adventureText('adventure.memory.pairfound', { remaining: payload.pairCount - answerState.resolvedPairIds.length }, `Pareja encontrada. Faltan ${payload.pairCount - answerState.resolvedPairIds.length}.`); }
        else feedback.textContent = adventureText('adventure.memory.pending', { paircount: payload.pairCount }, `Busca ${payload.pairCount} pares sin prisa. Puedes usar texto y teclado.`);
        memory.append(heading, instruction, grid, feedback); activity.append(memory);
      } else if (isTabla1SceneActivity(current)) {
        renderTabla1Scene(activity, {
          initialState: answerState,
          translate: adventureText,
          muted: !progressionState.soundEnabled,
          onStateChange: (nextState, kind) => {
            Object.assign(answerState, nextState);
            persistAdventureInteraction(current, answerState, kind);
            const nextBtn = document.getElementById('btn-adventure-next');
            if (nextBtn) nextBtn.disabled = answerState.status !== 'correct';
          },
          onFinish: (finalState) => {
            Object.assign(answerState, finalState, { status: 'correct' });
            persistAdventureInteraction(current, answerState, 'tabla1-finish');
            persistAdventureEvidence(current, answerState, { correct: true, firstAttemptCorrect: !answerState.conectar?.wrongOption });
            recordTabla1IntroCompleted(contextStorage, appleNamespace());
            const nextBtn = document.getElementById('btn-adventure-next');
            if (nextBtn) { nextBtn.disabled = false; nextBtn.click(); }
          },
          onExit: (savedState) => {
            Object.assign(answerState, savedState);
            persistAdventureInteraction(current, answerState, 'tabla1-exit');
            document.getElementById('btn-adventure-exit')?.click();
          }
        });
      } else if (isTabla1CommuteActivity(current)) {
        renderTabla1CommuteScene(activity, {
          initialState: answerState,
          translate: adventureText,
          muted: !progressionState.soundEnabled,
          onStateChange: (nextState, kind) => {
            Object.assign(answerState, nextState);
            persistAdventureInteraction(current, answerState, kind);
            const nextBtn = document.getElementById('btn-adventure-next');
            if (nextBtn) nextBtn.disabled = answerState.status !== 'correct';
          },
          onFinish: (finalState) => {
            Object.assign(answerState, finalState, { status: 'correct' });
            persistAdventureInteraction(current, answerState, 'commute-finish');
            persistAdventureEvidence(current, answerState, { correct: true, firstAttemptCorrect: !finalState.hadError });
            const ns = appleNamespace();
            recordTabla1CommuteCompleted(contextStorage, ns);
            recordTabla1FactorActionCompleted(contextStorage, ns, 6);
            const nextBtn = document.getElementById('btn-adventure-next');
            if (nextBtn) { nextBtn.disabled = false; nextBtn.click(); }
          },
          onExit: (savedState) => {
            Object.assign(answerState, savedState);
            persistAdventureInteraction(current, answerState, 'commute-exit');
            document.getElementById('btn-adventure-exit')?.click();
          }
        });
      } else if (earlyFactor) {
        if (earlyFactor === 1) answerState.placed = Math.max(0, Math.min(PLATE_LIMIT, Number.isInteger(answerState.placed) ? answerState.placed : 0));
        if (answerState.status === 'correct' && !answerState.mmChecked) {
          answerState.status = 'pending';
          answerState.accepted = false;
        }
        const renderAction = isAppleQuest(current.payload) ? renderAppleQuest : renderEarlyAppleAction;
        activity.append(renderAction({
          factor: earlyFactor, layout: current.payload.basketLayout, state: answerState, t: earlyAppleText,
          onFlightEffect: (name) => {
            if (currentView === 'aventura' && currentAdventureActivity()?.id === current.id) guide.playSceneEffect(name);
          },
          change: (patch, focusSelector, save = true) => {
            const animal = appleAnimal(current.payload.basketLayout);
            const received = save && ['pig','horse'].includes(animal) && Array.isArray(patch.mmBaskets)
              && patch.mmBaskets.some((zone,index) => answerState.mmBaskets?.[index]?.startsWith('pool') && !zone.startsWith('pool'));
            Object.assign(answerState, patch);
            if (received) guide.playSceneEffect(animal === 'pig' ? 'cerdo' : 'caballo');
            if (save) {
              answerState.status = 'pending';
              persistAdventureInteraction(current, answerState, 'tabla1-action-place');
            }
            renderAdventureView();
            const focus = activity.querySelector(focusSelector);
            (focus?.disabled ? activity.querySelector('[data-action-add]:not([disabled]), [data-action-remove]:not([disabled])') : focus)?.focus({ preventScroll: true });
          }
        }));
        if (isAppleQuest(current.payload) && answerState.status === 'error') {
          const feedback = document.createElement('p');
          feedback.className = 'adventure-feedback feedback-retry';
          feedback.setAttribute('role', 'status');
          feedback.textContent = earlyAppleText('questretry');
          activity.firstElementChild?.append(feedback);
        }
      } else if (isTabla1ObjectActionActivity(current)) {
        const target = Number(current.payload?.targetApples ?? current.payload?.factor ?? 1);
        const placed = Number.isInteger(answerState.placed) ? Math.max(0, Math.min(target, answerState.placed)) : 0;
        const done = placed === target;
        answerState.placed = placed;
        answerState.status = done ? 'correct' : 'pending';

        const scene = document.createElement('div');
        scene.className = 'tabla1-action-scene';
        scene.dataset.factor = String(target);
        scene.dataset.placed = String(placed);

        const header = document.createElement('div');
        header.className = 'tabla1-practice-header';
        const mascot = document.createElement('img');
        mascot.className = 'tabla1-fola tabla1-practice-star';
        mascot.src = done ? 'assets/mascot/celebrando.svg' : 'assets/mascot/normal.svg';
        mascot.alt = '';
        const prompt = document.createElement('p');
        prompt.className = 'adventure-prompt';
        prompt.textContent = target === 1
          ? adventureText('adventure.tabla1.action.prompt.one', {}, 'Pon 1 manzana en el plato')
          : adventureText('adventure.tabla1.action.prompt.many', { count: target }, `Pon ${target} manzanas en el plato`);
        header.append(mascot, prompt);

        const plate = document.createElement('button');
        plate.type = 'button';
        plate.className = `tabla1-action-plate${done ? ' is-complete' : ''}`;
        plate.setAttribute('aria-label', `${placed} / ${target}`);
        const plateBg = document.createElement('img');
        plateBg.className = 'tabla1-practice-plate-svg';
        plateBg.src = 'assets/objects/plato.svg';
        plateBg.alt = '';
        const apples = document.createElement('div');
        apples.className = 'tabla1-practice-apples';
        for (let i = 0; i < placed; i += 1) {
          const apple = document.createElement('img');
          apple.className = 'tabla1-practice-apple';
          apple.src = 'assets/objects/manzana.svg';
          apple.alt = '';
          apples.append(apple);
        }
        plate.append(plateBg, apples);

        const updatePlaced = (nextPlaced) => {
          const clamped = Math.max(0, Math.min(target, nextPlaced));
          answerState.placed = clamped;
          answerState.status = clamped === target ? 'correct' : 'pending';
          persistAdventureInteraction(current, answerState, 'tabla1-action-place');
          if (clamped === target) {
            persistAdventureEvidence(current, answerState, { correct: true, firstAttemptCorrect: true });
            recordTabla1FactorActionCompleted(contextStorage, appleNamespace(), target);
          }
          renderAdventureView();
        };

        plate.addEventListener('click', () => {
          if (answerState.placed < target) updatePlaced(answerState.placed + 1);
        });

        const controls = document.createElement('div');
        controls.className = 'tabla1-action-controls';
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn btn-primary tabla1-action-add';
        addBtn.dataset.actionAdd = '1';
        addBtn.disabled = done;
        const addIcon = document.createElement('img');
        addIcon.src = 'assets/objects/manzana.svg';
        addIcon.alt = '';
        addIcon.className = 'tabla1-action-add-icon';
        const addLabel = document.createElement('span');
        addLabel.textContent = adventureText('adventure.tabla1.action.add', {}, 'Poner 1 manzana');
        addBtn.append(addIcon, addLabel);
        addBtn.addEventListener('click', () => updatePlaced(answerState.placed + 1));

        const counter = document.createElement('span');
        counter.className = 'tabla1-action-counter';
        counter.textContent = `${placed} / ${target}`;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-secondary tabla1-action-remove';
        removeBtn.dataset.actionRemove = '1';
        removeBtn.disabled = placed === 0 || done;
        removeBtn.textContent = adventureText('adventure.tabla1.action.remove', {}, 'Quitar 1');
        removeBtn.addEventListener('click', () => updatePlaced(answerState.placed - 1));

        controls.append(addBtn, counter, removeBtn);

        const feedback = document.createElement('div');
        feedback.className = `adventure-feedback${done ? ' feedback-success' : ''}`;
        feedback.setAttribute('role', 'status');
        feedback.setAttribute('aria-live', 'polite');
        feedback.textContent = done
          ? adventureText('adventure.tabla1.action.done', { count: target }, `¡Listo! Ya tienes 1 grupo de ${target}.`)
          : '';

        scene.append(header, plate, controls, feedback);
        activity.append(scene);
      } else if (isOptionalAdventureActivity(current)) {
        activity.textContent = adventureText('adventure.challenge.prompt', { objective: current.objective }, `Reto opcional: ${current.objective}. Puedes omitirlo sin penalización.`);
      } else {
        activity.dataset.safeExit = 'true';
        activity.textContent = adventureText('adventure.unavailable', {}, 'Esta actividad no está disponible ahora. Conservamos tu progreso; puedes volver después.');
      }
      if (cleanApple && !answerState?.recoveryInvalid) makeSpokenText(
        activity, '#mm-instruction,.adventure-operation,.mm-equality-equation', i18n.effectiveLocale(), () => {
          if (currentView !== 'aventura' || currentAdventureActivity()?.id !== current.id
              || (guide.currentAudio && !guide.currentAudio.paused)) return;
          guide.notifyUserGesture();
          if (getAdventureAnswerState(current)?.mmSeries?.status === 'correct') {
            guide.speakInstruction(earlyAppleText('advanced'), {
              audioId: isSpanishApple(current) ? 'mm_advanced' : 'evento_acierto_05',
              editorialOnly:true, activity:current, returnState:GUIDE_STATES.CELEBRANDO
            });
          } else speakAdventureActivityInstruction(current);
        });
      if (answerState && !earlyFactor && !showAppleSeries && !reviewing && (!earlyQuestion || answerState.status === 'error')) renderC02Support(activity, current, answerState);
    }
    if (skip) skip.hidden = !isOptionalAdventureActivity(current);
    const next = document.getElementById('btn-adventure-next');
    const connected = isConnectedAdventureActivity(current, session?.plan?.version) && !answerState?.recoveryInvalid;
    const decision = adventureTransitionDecision({ activity: current, supported: connected, status: answerState?.status, skip: false });
    if (next) {
      const moment = lesson && connected ? learningMoment('explain','pending',presentedAppleLesson === appleLessonToken(current, lesson))
        : earlyQuestion && !showAppleSeries && connected ? learningMoment('answer', reviewing ? answerState.mmReview.status : answerState.status) : null;
      if (moment) setLearningContinue(next, moment);
      else {
        next.hidden = false;
        next.disabled = showAppleSeries ? !connected || !answerState.mmSeries.input : earlyFactor && connected ? !learningMoment('build').canContinue : !decision.allowed;
      }
    }
    if (next) next.removeAttribute('aria-describedby');
    const optionalChallenge = isOptionalAdventureActivity(current);
    if (activity && (optionalChallenge || connected)) delete activity.dataset.safeExit;
    if (current && !connected && !optionalChallenge && next) next.setAttribute('aria-describedby', 'adventure-safe-exit');
    const safeExit = document.getElementById('adventure-safe-exit');
    if (safeExit) safeExit.remove();
    if (current && !connected && !optionalChallenge && activity) {
      const message = document.createElement('p');
      message.id = 'adventure-safe-exit'; message.className = 'adventure-safe-exit';
      message.textContent = adventureText('adventure.safeexit.hint', {}, 'Usa “Volver después” para salir sin registrar una respuesta.');
      activity.append(message);
    }
  }

  const audioPlaybackLog = [];
  const APPLE_AUDIO_CATALOG_VERSION = 'editorial-mundo-manzana-v4';
  let lastAppleEffectScene = null;
  const isSpanishApple = (activity) => activity?.payload?.world === 'mundo-manzana' && i18n.effectiveLocale() === 'es-419';
  const appleQuestionClip = ({a, b}) => `pregunta_${String(a).padStart(2, '0')}x${String(b).padStart(2, '0')}`;

  function speakAdventureActivityInstruction(activity) {
    if (!activity) return null;
    if (isOptionalAdventureActivity(activity)) {
      const text = adventureText('adventure.challenge.offer', {}, '¡Encontramos un reto! ¿Quieres probarlo?');
      return guide.speakInstruction(text, {
        event: 'challenge:offer',
        editorialOnly: true,
        activity,
        returnState: GUIDE_STATES.NORMAL
      });
    }
    const state = getAdventureAnswerState(activity);
    const lesson = basketLesson(activity, state);
    if (lesson) {
      guide.setSceneAmbience(null);
      return speakBasketLesson(activity, lesson);
    }
    if (state?.mmSeries) {
      if (state.mmSeries.status === 'correct') return null;
      const series = appleSeries(activity.payload?.seriesAfter, activity.payload?.seriesDirection);
      if (!series) return null;
      const direction = series.values[1] < series.values[0] ? 'descending' : 'ascending';
      return guide.speakInstruction(earlyAppleText('seriesprompt'), {
        audioId: `adv_series_${direction}_instruction`, event: 'apple:series:instruction',
        editorialOnly: true, activity, returnState: GUIDE_STATES.NORMAL
      });
    }
    const review = appleReviewQuestion(state?.mmReview);
    if (review) {
      const audioId = appleQuestionClip(review);
      return guide.speakInstruction(earlyAppleText('reviewprompt'), {
        audioId, event: 'apple:review:' + review.expression, activity, editorialOnly: true, returnState: GUIDE_STATES.NORMAL
      });
    }
    const factor = earlyAppleFactor(activity);
    const applePrompt = factor ? (isAppleQuest(activity.payload) ? 'quest' + factor
      : factor === 1 ? 'one' : !activity.payload.basketLayout || activity.payload.basketLayout === 'compareTwo'
      ? 'two' : activity.payload.basketLayout.toLowerCase()) : null;
    const audioId = applePrompt ? 'mm_prompt_' + applePrompt
      : isEarlyAppleQuestion(activity) ? appleQuestionClip(activity.payload)
      : resolveActivityInstructionAudioId(activity);
    const text = document.querySelector('#adventure-activity .adventure-prompt')?.textContent
      || document.querySelector('#adventure-activity .tabla1-title')?.textContent
      || document.querySelector('#adventure-activity .adventure-operation')?.textContent
      || document.getElementById('adventure-guidance')?.textContent
      || 'Seguimos juntos.';
    const scene = applePrompt ? activity.id : null;
    const shouldCaw = applePrompt === 'quest7' && lastAppleEffectScene !== scene;
    lastAppleEffectScene = scene;
    guide.setSceneAmbience(applePrompt && (isRiverLayout(activity.payload.basketLayout) || applePrompt === 'quest8') ? 'rio' : null);
    const locale = i18n.effectiveLocale();
    const staticPath = audioId ? staticEditorialAudioPath(locale, audioId) : null;
    audioPlaybackLog.push({
      activityId: activity.id,
      family: activity.family,
      factor: activity.payload?.b ?? activity.payload?.factor ?? null,
      audioId,
      staticPath,
      locale,
      text,
      mode: audioId ? 'audio' : 'text-only'
    });
    if (audioPlaybackLog.length > 50) audioPlaybackLog.shift();
    if (!audioId) {
      const guidance = document.getElementById('adventure-guidance');
      if (guidance) guidance.textContent = text;
      return null;
    }
    return guide.speakInstruction(text, {
      event: `activity:${activity.templateId || activity.family}`,
      ...(shouldCaw ? { onComplete: () => {
        if (currentView === 'aventura' && currentAdventureActivity()?.id === scene
          && getAdventureAnswerState(activity)?.status !== 'correct') guide.playSceneEffect('cuervo');
      } } : {}),
      audioId,
      editorialOnly: true,
      activity,
      returnState: GUIDE_STATES.NORMAL
    });
  }

  function speakAdventureTransition({ phaseChanged = false } = {}) {
    const session = sessionRecovery.current;
    const current = currentAdventureActivity();
    const phase = session?.state?.phase || 'warming';
    if (earlyAppleFactor(current) || isEarlyAppleQuestion(current)) return speakAdventureActivityInstruction(current);
    if (phaseChanged) {
      const phaseText = adventurePhaseLabel(phase)
        || document.getElementById('adventure-guidance')?.textContent
        || adventureText('adventure.heading', {}, 'Seguimos juntos.');
      return guide.speakInstruction(phaseText, {
        event: `phase:${phase}`,
        editorialOnly: true,
        activity: current,
        returnState: GUIDE_STATES.NORMAL,
        onComplete: (result) => {
          if (result === 'ended' && currentView === 'aventura' && currentAdventureActivity()?.id === current?.id) {
            speakAdventureActivityInstruction(current);
          }
        }
      });
    }
    return speakAdventureActivityInstruction(current);
  }

  // Keep the original celebration as the reference take; vetted variants go here.
  const APPLE_SPANISH_SUCCESS_CLIPS = ['evento_acierto_01', 'mm_acierto02', 'mm_acierto03'];
  let appleSuccessClip = 0;
  function speakAdventureFeedback(correct, activity) {
    if (correct && isOptionalAdventureActivity(activity)) {
      guide.playEffect('acierto');
      return guide.speakInstruction(adventureText('adventure.challenge.complete', {}, '¡Terminaste el reto!'), {
        event: 'challenge:complete',
        editorialOnly: true,
        activity,
        returnState: GUIDE_STATES.CELEBRANDO
      });
    }
    if (correct) {
      guide.playEffect('acierto');
      const text = document.querySelector('#adventure-activity .feedback-success')?.textContent || '¡Muy bien!';
      return guide.speakInstruction(text, {
        event: 'feedback:success',
        ...(activity?.payload?.world === 'mundo-manzana'
          ? { audioId: isSpanishApple(activity) ? APPLE_SPANISH_SUCCESS_CLIPS[appleSuccessClip++ % APPLE_SPANISH_SUCCESS_CLIPS.length] : 'evento_acierto_0' + ((appleSuccessClip++ % 6) + 1) }
          : {}),
        editorialOnly: true,
        activity,
        returnState: GUIDE_STATES.CELEBRANDO
      });
    }
    guide.playEffect('intento');
    const text = document.querySelector('#adventure-activity .feedback-retry')?.textContent || 'Probemos otra vez.';
    return guide.speakInstruction(text, {
      event: 'feedback:retry',
      ...(activity?.payload?.world === 'mundo-manzana' ? { audioId: isSpanishApple(activity) ? (getAdventureAnswerState(activity)?.mmSeries ? 'mm_seriesretry' : 'mm_retry') : 'adv_retry_01' } : {}),
      editorialOnly: true,
      activity,
      returnState: GUIDE_STATES.PENSANDO
    });
  }

  function startSafeAdventureActivity() {
    const session = sessionRecovery.current;
    if (!session) return false;
    const currentIndex = session.state.activityIndex;
    const previousPhase = session.state.phase;
    const candidates = session.plan.activities
      .map((activity, index) => ({ activity, index }))
      .filter(({ activity, index }) => index !== currentIndex && isConnectedAdventureActivity(activity, session.plan.version));
    const next = candidates.find(({ index }) => index > currentIndex) || candidates[0];
    if (!next) return false;
    adventureAnswerStates.delete(next.activity.id);
    lastAdventureAdvance = null;
    sessionRecovery.transition(next.activity.phase, { activityIndex: next.index, c02Support: resetActivitySupport(next.activity.id) });
    renderAdventureView();
    speakAdventureTransition({ phaseChanged: previousPhase !== next.activity.phase });
    return true;
  }

  function startAppleWorld() {
    return startAdventure(1, { includeB10: true, includeTabla1Scene: true,
      optionalChallengePolicy: 'deterministic', counts: { warming: 1, practice: 6, closing: 1 } });
  }

  function startAdventure(level = 1, options = {}) {
    if (!sessionRecovery.current) startNewRound(level, options);
    adventureGroupingEnabled = true;
    adventureChallengeHelp.clear();
    navigateTo('aventura', { speak: true });
    return sessionRecovery.current;
  }

  function advanceAdventure({ skip = false } = {}) {
    const session = sessionRecovery.current;
    if (!session) return startAdventure();
    const current = session.plan.activities[session.state.activityIndex];
    if (!skip && lastAdventureAdvance === current?.id) return false;
    const answerState = getAdventureAnswerState(current);
    const connected = isConnectedAdventureActivity(current, session.plan.version) && !answerState?.recoveryInvalid;
    const skippable = isOptionalAdventureActivity(current);
    const earlyFactor = earlyAppleFactor(current);
    if (!skip && connected && earlyFactor && !answerState.mmChecked) {
      checkEarlyAppleAction(current, answerState, earlyFactor);
      return false; // Acierto y explicación permanecen visibles hasta el siguiente toque.
    }
    const visibleLesson = basketLesson(current, answerState);
    if (!skip && connected && visibleLesson && !learningMoment('explain','pending',presentedAppleLesson === appleLessonToken(current, visibleLesson)).canContinue) return false;
    if (!skip && connected) {
      const nextLesson = !isAppleQuest(current.payload) && basketLesson(current, answerState)
        && appleExplanation(current.payload.basketLayout ?? 'compareTwo', (answerState.mmExplanation ?? 0) + 1);
      if (nextLesson) {
        answerState.mmExplanation = (answerState.mmExplanation ?? 0) + 1;
        persistAdventureInteraction(current, answerState, 'tabla1-explanation-next');
        renderAdventureView();
        speakBasketLesson(current, nextLesson);
        document.getElementById('mm-instruction')?.focus({ preventScroll: true });
        return false;
      }
      const after = current?.payload?.seriesAfter;
      const series = appleSeries(after, current?.payload?.seriesDirection);
      if ((series || after === 10) && answerState.status === 'correct') {
        const reviewFacts = appleReviewFacts(after);
        if (!answerState.mmSeries && reviewFacts.length) {
          let review = answerState.mmReview;
          if (!review) {
            review = { order: shuffleAppleChoices(reviewFacts), index: 0, status: 'pending', selected: null, evidence: [] };
            answerState.mmReview = review;
          } else if (review.index < review.order.length) {
            if (review.status !== 'correct') return false;
            review.evidence.push({ fact: review.order[review.index], attempts: review.attempts });
            if (after === 10) recordTabla1ReviewFactorCovered(contextStorage, appleNamespace(), Number(review.order[review.index].split('x')[1]));
            review.index += 1;
            review.status = 'pending';
            review.selected = null;
            delete review.attempts;
            delete review.mmOrder;
          }
          if (review.index < review.order.length) {
            persistAdventureInteraction(current, answerState, 'tabla1-review-step');
            renderAdventureView();
            speakAdventureActivityInstruction(current);
            document.getElementById('mm-instruction')?.focus({ preventScroll: true });
            return false;
          }
        }
        if (after !== 10 && !answerState.mmSeries) {
          answerState.mmSeries = { input: '', status: 'pending' };
          persistAdventureInteraction(current, answerState, 'tabla1-series-start');
          guide.cancelSpeech?.();
          renderAdventureView();
          speakAdventureActivityInstruction(current);
          document.getElementById('mm-instruction')?.focus({ preventScroll: true });
          return false;
        }
        if (after !== 10 && answerState.mmSeries?.status !== 'correct') {
          if (!answerState.mmSeries.input) return false;
          const correct = Number(answerState.mmSeries.input) === series.answer;
          answerState.mmSeries.status = correct ? 'correct' : 'error';
          if (!correct) answerState.mmSeries.input = '';
          persistAdventureInteraction(current, answerState, 'tabla1-series-check');
          guide.playEffect(correct ? 'avance' : 'intento');
          renderAdventureView();
          if (correct) {
            celebrateAppleSeries(series.celebration);
            guide.speakInstruction(earlyAppleText('advanced'), {
              event: 'apple:series:complete', audioId: isSpanishApple(current) ? 'mm_advanced' : 'evento_acierto_05',
              editorialOnly:true, activity:current, returnState:GUIDE_STATES.CELEBRANDO
            });
          }
          if (!correct) speakAdventureFeedback(false, current);
          (correct ? document.getElementById('mm-instruction') : document.querySelector('[data-mm-digit="1"]'))?.focus({ preventScroll: true });
          return false;
        }
      }
    }
    const decision = adventureTransitionDecision({ activity: current, supported: connected, status: answerState?.status, skip: skip && skippable });
    if (!decision.allowed) {
      renderAdventureView();
      return false;
    }
    clearAppleCelebration();
    const nextIndex = session.state.activityIndex + 1;
    if (nextIndex >= session.plan.activities.length) {
      lastAdventureAdvance = current?.id || null;
      sessionRecovery.complete();
      const coverage = enteredFromWorldMap && session.plan.table === 1 &&
        current?.payload?.world === 'mundo-manzana' &&
        readTabla1Coverage(contextStorage, appleNamespace());
      if (coverage?.stage === 'learning') {
        // The session boundary is internal. Continue inside the selected world.
        sessionRecovery.explicitExit();
        startAppleWorld();
        return;
      }
      navigateTo('fin', { speak: true, fromAdventure: true });
      return;
    }
    const previousPhase = session.state.phase;
    const nextPhase = session.plan.activities[nextIndex].phase;
    const phaseChanged = previousPhase !== nextPhase;
    lastAdventureAdvance = current?.id || null;
    sessionRecovery.transition(nextPhase, { activityIndex: nextIndex, c02Support: resetActivitySupport(session.plan.activities[nextIndex].id) });
    renderAdventureView();
    // The previous activity may have scrolled its controls down the page.
    // Start the new activity above the fold, outside the sticky header.
    globalThis.scrollTo?.({ top: 0, behavior: 'instant' });
    if (skip && skippable) {
      guide.speakInstruction('Puedes saltar este reto y seguir jugando.', {
        event: 'challenge:skip',
        editorialOnly: true,
        activity: current,
        returnState: GUIDE_STATES.NORMAL,
        onComplete: (result) => {
          if (result === 'ended' && currentView === 'aventura') {
            speakAdventureTransition({ phaseChanged });
          }
        }
      });
    } else {
      speakAdventureTransition({ phaseChanged });
    }
    return true;
  }

  function startAdventureWithPlan(plan) {
    adventureGroupingEnabled = plan?.activities?.some((activity) => activity?.family === 'agrupaciones') === true;
    adventureAnswerStates.clear();
    openAppleQuestion = null;
    lastAdventureAdvance = null;
    adventureChallengeHelp.clear();
    adventureInteractionSequence = 0;
    sessionRecovery.start(plan);
    navigateTo('aventura', { speak: true });
    return sessionRecovery.current;
  }

  /**
   * Inicia una nueva ronda para un nivel dado con factores derivados o seleccionados.
   * La demostración es no evaluable y las estrellas permanecen intactas en 0.
   */
  function startNewRound(level = 1, options = {}) {
    adventureAnswerStates.clear();
    openAppleQuestion = null;
    lastAdventureAdvance = null;
    adventureInteractionSequence = 0;
    const requestedLevel = Number(level) || MIN_LEVEL;
    const validatedLevel = isLevelUnlocked(requestedLevel, progressionState.highestUnlockedLevel)
      ? requestedLevel
      : MIN_LEVEL;

    const previousB = (currentRound && currentRound.level === validatedLevel) ? currentRound.b : null;
    let factors;
    if (forcedAprendeFactors) {
      factors = { ...forcedAprendeFactors };
    } else {
      factors = selectAprendeFactors(validatedLevel, {
        a: options.a,
        b: options.b,
        previousB
      });
    }

    const model = createAprendeModel(factors.a, factors.b);
    const roundOptions = {
      ...(forcedRoundOptions || {}),
      ...options
    };
    const tableEvidence = progressionState.tables?.[validatedLevel] || {};
    roundOptions.pendingFactors ??= getTableDomainSummary(validatedLevel, tableEvidence).pendingFactors;
    roundOptions.coveredFactors ??= tableEvidence.coveredFactors || [];
    roundOptions.failedHistory ??= tableEvidence.failedOperations || [];
    roundOptions.storage = contextStorage;
    roundOptions.adaptationStorage = contextStorage;
    roundOptions.adaptationNamespace = authContext.get().profileId || 'guest';
    roundOptions.adaptationEvidence ??= {
      activity: `table-${validatedLevel}`,
      firstAttemptCorrect: null,
      consecutiveErrors: 0,
      hintsUsed: 0,
      autonomy: null,
      transfer: null,
      retention: null
    };
    // Una sesión nueva recibe una identidad segura; la ruta del motor queda pura
    // y reproducible a partir de esta semilla. Los fixtures con randomFn siguen
    // usando la compatibilidad histórica del motor.
    if (typeof roundOptions.randomFn !== 'function' && !roundOptions.seed) roundOptions.seed = createSessionSeed();
    roundOptions.persistPlan = true;

    const qRound = createQuestionRound(validatedLevel, roundOptions);

    if (qRound.plan) {
      const sessionId = `session-${qRound.plan.seed}`;
      const tabla1Namespace = appleNamespace();
      const includeTabla1Practice = validatedLevel === 1
        && options.includeTabla1Scene === true
        && options.includeTabla1Practice !== false
        && options.includePatterns !== true
        && options.includeRepeatedSums !== true;
      const tabla1Coverage = includeTabla1Practice ? readTabla1Coverage(contextStorage, tabla1Namespace) : null;
      const adventurePlan = generateAdventurePlan({
        sessionId,
        cycleId: sessionId,
        seed: qRound.plan.seed,
        table: options.includeB10 ? validatedLevel : qRound.plan.config.table,
        namespace: tabla1Namespace,
        evidence: roundOptions.adaptationEvidence,
        history: qRound.plan.history,
        counts: options.counts,
        includeGrouping: true,
        includeRepeatedSums: true,
        includePatterns: options.includePatterns === true,
        includeMemory: options.includeMemory === true,
        includeB07: options.includeB07 === true,
        includeB10: options.includeB10 === true,
        includeTabla1Scene: options.includeTabla1Scene === true,
        includeTabla1Practice,
        tabla1Coverage,
        optionalChallengePolicy: options.optionalChallengePolicy || (options.includeOptionalChallenge === true ? 'force' : 'disabled'),
        counts: options.includePatterns === true
          ? { ...options.counts, practice: Math.max(6, options.counts?.practice || 0) }
          : options.counts
      });
      sessionRecovery.start(adventurePlan);
    }

    currentRound = {
      level: validatedLevel,
      a: factors.a,
      b: factors.b,
      aprendeModel: model,
      questionRound: qRound,
      demonstrationShown: false,
      demoShown: false,
      stars: 0, // Invariante: las estrellas se obtienen en preguntas evaluables, nunca en Aprende
      get questions() {
        return this.questionRound ? this.questionRound.questions : [];
      },
      get currentIndex() {
        return this.questionRound ? this.questionRound.currentIndex : 0;
      },
      get summary() {
        return this.questionRound ? this.questionRound.summary : null;
      }
    };

    learningHistory.startRound(validatedLevel);
    void metricsReady.then(() => metricsOutbox.drain());

    return currentRound;
  }

  function hasPreviousProgress() {
    if (progressionState.highestUnlockedLevel > MIN_LEVEL) return true;
    return Object.values(progressionState.tables || {}).some((table) =>
      table.recentRounds?.length || table.coveredFactors?.length || table.failedOperations?.length
    );
  }

  function prepareWelcomeCopy(isReturning) {
    const heading = document.getElementById('heading-inicio');
    const subtitle = document.querySelector('#view-inicio .instruction-text');
    const mascotStatus = document.getElementById('mascot-status-inicio');
    if (subtitle) subtitle.hidden = false;
    if (mascotStatus) mascotStatus.hidden = false;
    if (isReturning) {
      if (heading) heading.textContent = adventureText('adventure.welcome.returning.title', {}, '¡Qué bueno verte de nuevo!');
      if (subtitle) subtitle.textContent = adventureText('adventure.welcome.returning.subtitle', {}, '¿Jugamos otra ronda?');
      return { text: adventureText('adventure.welcome.returning.spoken', {}, '¡Qué bueno verte de nuevo! ¿Jugamos otra ronda?'), event: 'bienvenidaRegreso' };
    }
    if (heading) heading.textContent = i18n.fallback('adventure.welcome', '¡Hola! Soy Múltiplo');
    if (subtitle) subtitle.textContent = adventureText('adventure.welcome.subtitle', {}, '¡Qué alegría jugar contigo!');
    return { text: adventureText('adventure.welcome.spoken', {}, '¡Hola! Soy Múltiplo. ¡Qué alegría jugar contigo!'), event: 'bienvenida' };
  }

  function setEntryReadiness(ready) {
    entryReady = Boolean(ready);
    const status = document.getElementById('entry-readiness-status');
    if (status) {
      status.dataset.i18nKey = ready ? 'home.entry.ready' : 'home.entry.preparing';
      status.setAttribute('data-i18n', status.dataset.i18nKey);
      status.textContent = i18n.fallback(status.dataset.i18nKey, ready ? 'El juego está listo para empezar.' : 'Estamos preparando el juego…');
    }
    const coverPlay = document.getElementById('btn-cover-play');
    if (coverPlay) coverPlay.disabled = !ready;
    for (const id of ['btn-start-game', 'btn-adventure-start']) {
      const button = document.getElementById(id);
      if (!button) continue;
      button.disabled = !ready || entryIntentInFlight || welcomeTransitionInFlight;
      button.setAttribute('aria-disabled', String(button.disabled));
      button.setAttribute('aria-busy', String(!ready));
    }
  }

  function beginChildEntry() {
    if (!entryReady || entryIntentInFlight || welcomeTransitionInFlight || startingFromHome) return false;
    entryIntentInFlight = true;
    startingFromHome = true;
    const token = ++welcomeToken;
    const startButton = document.getElementById('btn-start-game');
    const adventureButton = document.getElementById('btn-adventure-start');
    const continueButton = document.getElementById('btn-welcome-continue');
    if (startButton) { startButton.disabled = true; startButton.hidden = true; }
    if (adventureButton) { adventureButton.disabled = true; adventureButton.hidden = true; }
    setLevelsVisibility(false);
    if (continueButton) { continueButton.hidden = false; continueButton.disabled = false; }
    guide.notifyUserGesture();
    const welcome = prepareWelcomeCopy(hasPreviousProgress());
    // Narration is advisory: its completion, delay, or failure never owns the
    // welcome transition or the availability of Continuar.
    void guide.speakInstruction(welcome.text, { event: welcome.event });
    return token;
  }

  function setLevelsVisibility(visible) {
    levelsVisible = Boolean(visible);
    const levelsSection = document.getElementById('levels-section');
    if (levelsSection) levelsSection.hidden = !levelsVisible;
  }

  function finishWelcome(token) {
    if (token !== welcomeToken || !startingFromHome || welcomeTransitionInFlight) return false;
    welcomeTransitionInFlight = true;
    startingFromHome = false;
    entryIntentInFlight = false;
    guide.cancelSpeech();
    setLevelsVisibility(false);

    const startButton = document.getElementById('btn-start-game');
    const continueButton = document.getElementById('btn-welcome-continue');
    if (startButton) startButton.hidden = true;
    if (continueButton) continueButton.hidden = true;
    const adventureButton = document.getElementById('btn-adventure-start');
    if (adventureButton) adventureButton.hidden = true;
    startAppleWorld();
    welcomeTransitionInFlight = false;
    return true;
  }

  // Inicializar el coordinador de la guía
  const audioCache = createAudioCacheAdapter({ cacheName: 'multiplo-audio-req-79', maxBytes: 5 * 1024 * 1024, maxEntryBytes: 512 * 1024, maxEntries: 32 });
  // Descarta entradas de catálogos anteriores antes de habilitar cualquier uso
  // interactivo de la guía; un fallo de almacenamiento no debe bloquear el juego.
  void audioCache.clearIncompatible({ catalogVersion: APPLE_AUDIO_CATALOG_VERSION, namespace: 'guest' }).catch(() => null);
  guide = new StarGuideCoordinator({
    audioCache,
    catalogVersion: APPLE_AUDIO_CATALOG_VERSION,
    namespace: 'guest',
    localeProvider: () => i18n.effectiveLocale(),
    onStateChange: (state, info) => {
      updateMascotVisuals(currentView, state, info);
    },
    onInstructionChange: (text) => {
      updateInstructionDisplay(currentView, text);
    },
    onAudioStatusChange: ({ code }) => {
      const status = document.getElementById('audio-status');
      if (!status) return;
      status.textContent = code === 'play-rejected' || code === 'resource-corrupt' || code === 'invalid-player'
        || code === 'resource-missing' || code === 'cache-miss' || code === 'cache-error' || code === 'factory-error'
        ? i18n.fallback('accessibility.audio.fallback', 'Puedes continuar leyendo el texto; el audio no está disponible.')
        : '';
      status.hidden = !status.textContent;
    }
  });

  /**
   * Actualiza los elementos visuales de la mascota (imagen, texto alternativo y etiqueta accesible)
   */
  function updateMascotVisuals(viewId, state, info = STATE_DESCRIPTIONS[state]) {
    const mascotImg = document.getElementById(`mascot-img-${viewId}`);
    if (mascotImg) {
      const assetPath = MASCOT_ASSETS[state] || MASCOT_ASSETS.normal;
      mascotImg.src = assetPath;
      mascotImg.alt = `Mascota estrella Múltiplo: ${info ? info.label : state}`;
      renderAccessoryLayers(mascotImg, accessoryStore.composition(state));
    }

    const statusBadge = document.getElementById(`mascot-status-${viewId}`);
    if (statusBadge && info) {
      statusBadge.setAttribute('data-state', state);
      const iconSpan = statusBadge.querySelector('.status-icon');
      if (iconSpan) iconSpan.textContent = info.icon;
      const textSpan = statusBadge.querySelector('.status-text');
      if (textSpan) textSpan.textContent = info.text;
    }
  }

  function renderAllAccessoryLayers() {
    const states = { inicio: 'normal', aventura: 'normal', aprende: 'normal', juego: 'normal', fin: 'celebrando' };
    for (const [viewId, state] of Object.entries(states)) {
      const image = document.getElementById(`mascot-img-${viewId}`);
      if (image) renderAccessoryLayers(image, accessoryStore.composition(state));
    }
  }

  function processRewardAndEquip(event) {
    const result = rewardStore.process(event);
    for (const reward of result.granted || []) {
      accessoryStore.equip(reward.accessoryId);
      celebrationStore.present(createCelebrationPayload({
        eventId: `${event.id}:${reward.achievementId}`,
        achievementId: reward.achievementId,
        accessoryId: reward.accessoryId,
        locale: i18n.effectiveLocale(),
        text: i18n.fallback('celebration.title', '¡Nuevo logro!')
      }));
    }
    renderAllAccessoryLayers();
    return result;
  }

  function renderWardrobeSurface() {
    const surface = document.getElementById(currentView === 'fin' ? 'wardrobe-surface-fin' : 'wardrobe-surface');
    if (!surface) return;
    surface.hidden = false;
    renderWardrobe(surface, {
      store: accessoryStore,
      rewards: rewardStore.read(),
      locale: i18n.effectiveLocale(),
      onClose: () => { surface.hidden = true; document.getElementById(currentView === 'fin' ? 'btn-fin-open-wardrobe' : 'btn-open-wardrobe')?.focus(); },
      onChange: () => renderAllAccessoryLayers()
    });
  }

  function renderCelebrationSurface() {
    const panel = document.getElementById('fin-celebration');
    const latest = celebrationStore.read().last;
    if (!panel) return;
    panel.hidden = !latest;
    if (latest) {
      document.getElementById('fin-celebration-title').textContent = i18n.fallback('celebration.title', '¡Nuevo logro!');
      document.getElementById('fin-celebration-text').textContent = latest.text;
    }
    const wardrobe = document.getElementById('wardrobe-surface-fin');
    if (wardrobe) wardrobe.hidden = true;
  }

  /**
   * Actualiza el texto de instrucción si la vista lo requiere.
   * En la vista Juego, el encabezado conserva la notación matemática exigida ('¿Cuánto es a × b?'
   * y '¿Cuál multiplicación da N?') fijada por renderCurrentQuestion, por lo que no se sobrescribe
   * con la locución fonética hablada en palabras (spokenPrompt).
   */
  function updateInstructionDisplay(viewId, text) {
    if (viewId === 'aventura' && text) {
      const guidance = document.getElementById('adventure-guidance');
      if (guidance) guidance.textContent = text;
    }
    // Conservar encabezado con notación matemática en la vista Juego sin sobrescribirlo
  }

  /**
   * Cambia de forma accesible la vista visible en la aplicación.
   * Cancela la voz previa al cambiar de actividad para no solapar discursos.
   * @param {string} viewId - Identificador de la vista ('inicio', 'aprende', 'juego', 'fin')
   * @param {Object} [options] - Opciones de transición (ej. speak)
   */
  function navigateTo(viewId, options = {}) {
    if (![...BASE_VIEWS, 'practica'].includes(viewId)) {
      console.warn(`[Múltiplo] Vista desconocida: ${viewId}`);
      return;
    }

    // Cancelar voz anterior de forma inmediata antes de cambiar de actividad
    guide.cancelSpeech();
    if (viewId !== 'ruedas') wheelsWorld?.hide();
    if (viewId !== 'trio') trioWorld?.hide();
    if (viewId !== 'mapa') worldMap?.hide();

    if ((viewId === 'inicio' && currentView !== 'inicio'
        || viewId === 'mapa' && currentView === 'fin') && !options.preserveSession) {
      sessionRecovery.explicitExit();
      const metricsEventId = learningHistory.getActiveRoundMetricsEventId();
      if (learningHistory.endSession('completed')) captureMetrics(metricsEventId);
    }

    [...BASE_VIEWS, 'practica'].forEach((id) => {
      const section = document.getElementById(`view-${id}`);
      if (!section) return;

      if (id === viewId) {
        section.hidden = false;
        section.classList.add('view-active');

        // Enfocar el encabezado principal de la vista por accesibilidad
        const heading = section.querySelector('h1, h2');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
        if (viewId === 'aventura' && typeof globalThis.scrollTo === 'function') {
          globalThis.scrollTo(0, 0);
        }
      } else {
        section.hidden = true;
        section.classList.remove('view-active');
      }
    });

    if (viewId !== 'aventura') {
      guide.setSceneAmbience(null);
      guide.stopCurrentEffectAudio();
      lastAppleEffectScene = null;
      openAppleQuestion = null;
      clearAppleCelebration();
    }
    if (viewId === 'mapa') {
      renderTrioMapLabel();
      const fromWorld = currentView === 'fin' ? 'apple' : currentView === 'ruedas' ? 'wheels' : currentView === 'trio' ? 'trio' : null;
      const finished = worldEntry?.id === fromWorld && !worldEntry.completed ? fromWorld : null;
      worldMap?.render({finished});
      if (currentView !== 'mapa') worldEntry = null;
    }
    currentView = viewId;
    if (viewId === 'inicio') {
      startingFromHome = false;
      entryIntentInFlight = false;
      welcomeTransitionInFlight = false;
      const startButton = document.getElementById('btn-start-game');
      if (startButton) {
        startButton.disabled = !entryReady;
        startButton.hidden = levelsVisible;
      }
      const adventureButton = document.getElementById('btn-adventure-start');
      if (adventureButton) {
        adventureButton.disabled = !entryReady;
        adventureButton.hidden = levelsVisible;
      }
    }

    // Configurar estado inicial de la mascota según la vista
    if (viewId === 'practica') {
      guide.setState(GUIDE_STATES.NORMAL);
      if (optionalMode) {
        const catalog = document.getElementById('optional-practice-catalog');
        renderOptionalCatalog(catalog, startOptionalActivity);
        renderAdventureCatalog(catalog, startCatalogActivity);
        if (options.speak) guide.speakInstruction('Elige un minijuego. Puedes probar sin afectar tus estrellas.', { event: 'practicaOpcional', returnState: GUIDE_STATES.NORMAL });
      } else {
        renderGroupingView();
        if (options.speak) speakGrouping('Construye grupos iguales. Puedes probar sin afectar tus estrellas.');
      }
      return;
    }
    if (viewId === 'aventura') {
      guide.setState(GUIDE_STATES.NORMAL);
      renderAdventureView();
      if (options.speak) speakAdventureTransition({ phaseChanged: true });
      return;
    }
    if (viewId === 'fin') {
      guide.setState(GUIDE_STATES.CELEBRANDO);
      const adventureSession = options.fromAdventure ? sessionRecovery.current : null;
      if (sessionRecovery.current) sessionRecovery.complete();
      let finSpoken = GUIDE_SCRIPT.cierre;
      if (currentRound && currentRound.questionRound && (options.fromAdventure || currentRound.questionRound.summary)) {
        const cycle = adventureSession || sessionRecovery.current;
        if (!currentRound.rewardEventProcessed) {
          const cycleId = cycle?.plan?.cycleId || currentRound.questionRound.plan?.cycleId || `round-${currentRound.level}`;
          const rewardEvidence = deriveCycleRewardEvidence({
            questions: currentRound.questionRound.questions,
            session: cycle
          });
          if (rewardEvidence.reinforcement) {
            processRewardAndEquip({
              id: `reinforcement:${cycleId}`,
              type: 'reinforcement.after-difficulty',
              confirmed: true,
              cycleId
            });
          }
          if (rewardEvidence.pattern) {
            processRewardAndEquip({
              id: `pattern:${cycleId}`,
              type: 'pattern.cycle.completed',
              confirmed: true,
              cycleId
            });
          }
          processRewardAndEquip({
            id: `cycle:${cycleId}`,
            type: 'cycle.completed',
            confirmed: true,
            cycleId,
            varied: rewardEvidence.varied,
            representations: rewardEvidence.representations
          });
          currentRound.rewardEventProcessed = true;
        }
        const progressionResult = closeRoundProgression(
          progressionState,
          currentRound,
          contextStorage
        );
        const completed = currentRound.questionRound.summary
          ? learningHistory.completeRound(
              currentRound.questionRound.summary,
              progressionResult,
              currentRound.questionRound.isFinished === true
            )
          : false;
        if (completed) captureMetrics(learningHistory.getActiveRoundMetricsEventId());
        updateLevelsView();
        const finSummary = options.fromAdventure
          ? summarizeAdventureSession(cycle)
          : currentRound.questionRound.summary;
        const finInfo = renderFinView(finSummary, progressionResult);
        renderCelebrationSurface();
        if (finInfo && finInfo.spokenText) {
          finSpoken = finInfo.spokenText;
        }
      } else if (options.fromAdventure) {
        const finSummary = summarizeAdventureSession(adventureSession || sessionRecovery.current);
        const finInfo = renderFinView(finSummary, null);
        renderCelebrationSurface();
        if (finInfo && finInfo.spokenText) {
          finSpoken = finInfo.spokenText;
        }
      }
      if (options.speak) {
        guide.playEffect(options.fromAdventure && enteredFromWorldMap ? 'avance' : 'celebracion');
        if (options.fromAdventure) {
          guide.speakInstruction(finSpoken, { event: 'closing:end', ...(enteredFromWorldMap && i18n.effectiveLocale() === 'es-419' ? { audioId:'mm_questworlddone' } : {}), editorialOnly: true, returnState: GUIDE_STATES.CELEBRANDO });
        } else {
          guide.speakInstruction(finSpoken, { event: 'finRonda', returnState: GUIDE_STATES.CELEBRANDO });
        }
      }
    } else if (viewId === 'aprende') {
      if (!currentRound) {
        startNewRound(1);
      }

      const container = document.getElementById('aprende-content');
      if (container && currentRound.aprendeModel) {
        renderAprende(container, currentRound.aprendeModel);
      }

      currentRound.demonstrationShown = true;
      currentRound.demoShown = true;
      if (sessionRecovery.current) sessionRecovery.transition('warming', { activityIndex: 0 });
      guide.setState(GUIDE_STATES.NORMAL);

      if (options.speak && currentRound.aprendeModel) {
        guide.speakInstruction(currentRound.aprendeModel.narrationText, { event: 'aprende', context: currentRound.aprendeModel, returnState: GUIDE_STATES.NORMAL });
      }
    } else if (viewId === 'juego') {
      if (!currentRound || !currentRound.questionRound) {
        startNewRound(1);
      }
      guide.setState(GUIDE_STATES.NORMAL);
      if (sessionRecovery.current) sessionRecovery.transition('practice', { activityIndex: currentRound.questionRound.currentIndex });
      renderCurrentQuestion(Boolean(options.speak));
    } else {
      guide.setState(GUIDE_STATES.NORMAL);
    }
  }

  function speakGrouping(text) {
    const guideText = document.getElementById('grouping-guide');
    if (guideText) guideText.textContent = text;
    guide.speakInstruction(text, { event: 'practicaAgrupaciones', returnState: GUIDE_STATES.NORMAL });
  }

  function renderGroupingView() {
    const container = document.getElementById('grouping-practice-content');
    renderGroupingPractice(container, groupingState, {
      onAction: (nextState) => { groupingState = nextState; renderGroupingView(); }
    });
    for (const [id, value] of [['grouping-target-a', groupingState.a], ['grouping-target-b', groupingState.b]]) {
      const select = document.getElementById(id);
      if (select) select.value = String(value);
    }
    const feedback = document.getElementById('grouping-feedback');
    if (feedback) {
      feedback.hidden = true;
      feedback.textContent = '';
      feedback.className = 'feedback-box';
      delete feedback.dataset.message;
    }
  }

  function showOptionalMode(showActivity = false) {
    const surface = document.getElementById('optional-practice-surface');
    if (surface) surface.hidden = false;
    document.querySelectorAll('#view-practica > .view-card > *:not(#optional-practice-surface)').forEach((node) => { node.hidden = true; });
    optionalMode = true;
    if (showActivity) {
      const catalog = document.getElementById('optional-practice-catalog');
      renderOptionalCatalog(catalog, startOptionalActivity);
      renderAdventureCatalog(catalog, startCatalogActivity);
    }
  }

  function showGroupingMode() {
    optionalMode = false;
    const surface = document.getElementById('optional-practice-surface');
    if (surface) surface.hidden = true;
    document.querySelectorAll('#view-practica > .view-card > *:not(#optional-practice-surface)').forEach((node) => { node.hidden = false; });
  }

  function renderOptionalActivity() {
    if (!optionalActivity) return;
    const labels = { [OPTIONAL_TYPES.REPEATED_SUM]: 'Sumas repetidas', [OPTIONAL_TYPES.SKIP_COUNTING]: 'Conteo por intervalos', [OPTIONAL_TYPES.ARITHMETIC_PATTERN]: 'Patrones aritméticos' };
    document.getElementById('optional-practice-catalog').hidden = true;
    document.getElementById('optional-practice-activity').hidden = false;
    document.getElementById('btn-optional-back').hidden = true;
    document.getElementById('optional-practice-type').textContent = labels[optionalActivity.type];
    document.getElementById('optional-practice-prompt').textContent = optionalActivity.terms.map((term) => term === null ? '__' : term).join(' + ');
    if (optionalActivity.type !== OPTIONAL_TYPES.REPEATED_SUM) document.getElementById('optional-practice-prompt').textContent = optionalActivity.terms.map((term) => term === null ? '__' : term).join(', ');
    document.getElementById('optional-practice-difficulty').textContent = `Dificultad: ${optionalActivity.difficulty}. Objetivo: ${optionalActivity.objective}`;
    const terms = document.getElementById('optional-practice-terms');
    terms.textContent = optionalActivity.type === OPTIONAL_TYPES.REPEATED_SUM ? `Completa: ${optionalActivity.terms.map((term) => term === null ? '__' : term).join(' + ')}` : `Completa el término que falta: ${optionalActivity.terms.map((term) => term === null ? '__' : term).join(', ')}`;
    const options = document.getElementById('optional-practice-options');
    options.innerHTML = optionalActivity.alternatives.map((value) => `<button type="button" class="btn btn-option" data-optional-answer="${value}">${value}</button>`).join('');
    options.querySelectorAll('[data-optional-answer]').forEach((button) => button.addEventListener('click', () => answerOptionalActivity(Number(button.dataset.optionalAnswer))));
    document.getElementById('optional-practice-feedback').hidden = true;
    document.getElementById('optional-practice-explanation').hidden = true;
    document.getElementById('btn-optional-retry').hidden = true;
  }

  function startOptionalActivity(type) {
    guide.notifyUserGesture();
    optionalActivity = generateOptionalActivity(type, { seed: `${type}-${Date.now()}` });
    renderOptionalActivity();
    guide.speakInstruction(optionalActivity.objective, { event: 'minijuegoOpcional', returnState: GUIDE_STATES.NORMAL });
  }

  function startCatalogActivity(family) {
    guide.notifyUserGesture();
    const activity = generateCatalogActivity({ family, seed: createSessionSeed() });
    optionalActivity = { type: `catalog:${family}`, objective: `Explora ${ACTIVITY_CATALOG.find((item) => item.family === family).title}.`, difficulty: activity.grade, terms: activity.payload.terms || [activity.payload.expression || activity.payload.left || activity.solution, null, activity.solution], gapIndex: 1, answer: activity.solution, alternatives: [activity.solution, Math.max(1, activity.solution - 1), Math.min(100, activity.solution + 1)], explanation: 'Puedes resolverla con texto y controles seleccionables.', seed: activity.seed, catalogActivity: activity };
    renderOptionalActivity();
    guide.speakInstruction(optionalActivity.objective, { event: 'actividadCatalogo', returnState: GUIDE_STATES.NORMAL });
  }

  function answerOptionalActivity(value) {
    if (!optionalActivity) return;
    guide.notifyUserGesture();
    const result = optionalActivity.catalogActivity
      ? { correct: Number(value) === optionalActivity.answer, answer: optionalActivity.answer, explanation: optionalActivity.explanation }
      : evaluateOptionalActivity(optionalActivity, value);
    optionalStore.recordFirstAttempt(optionalActivity, value);
    const feedback = document.getElementById('optional-practice-feedback');
    feedback.hidden = false;
    feedback.className = `feedback-box ${result.correct ? 'feedback-success' : 'feedback-retry'}`;
    feedback.textContent = result.correct ? '¡Muy bien! Encontraste la respuesta.' : 'Casi. Puedes reintentarlo sin perder nada.';
    document.getElementById('optional-practice-explanation').hidden = false;
    document.getElementById('optional-practice-explanation').textContent = result.explanation;
    document.getElementById('btn-optional-retry').hidden = result.correct;
    if (result.correct) document.querySelectorAll('[data-optional-answer]').forEach((button) => { button.disabled = true; });
    guide.speakInstruction(result.correct ? result.explanation : 'Mira la explicación y vuelve a intentarlo.', { event: 'resultadoMinijuego', returnState: GUIDE_STATES.NORMAL });
  }

  function checkGrouping() {
    const snapshot = groupingSnapshot(groupingState);
    const feedback = document.getElementById('grouping-feedback');
    if (!feedback) return snapshot;
    feedback.hidden = false;
    feedback.dataset.message = 'true';
    feedback.className = `feedback-box ${snapshot.isExact ? 'feedback-success' : 'feedback-retry'}`;
    feedback.textContent = snapshot.isExact
      ? `¡Muy bien! ${snapshot.repeatedSum}. La construcción es correcta.`
      : snapshot.total === snapshot.a * snapshot.b
        ? 'El total coincide, pero iguala todos los grupos para que sean de la misma cantidad.'
        : `Aún tienes ${snapshot.total}. Construye ${snapshot.a} grupos de ${snapshot.b}.`;
    speakGrouping(feedback.textContent);
    return snapshot;
  }

  /**
   * Renderiza grupos visuales en el contenedor de grupos de Juego
   */
  function renderJuegoGroups(container, groups, ariaLabel) {
    if (!container) return;
    container.innerHTML = '';
    container.setAttribute('aria-label', ariaLabel || 'Grupos de manzanas');

    groups.forEach((group) => {
      const groupDiv = document.createElement('div');
      groupDiv.className = 'item-group';
      groupDiv.setAttribute('aria-label', group.ariaLabel || `Grupo con ${group.itemCount} manzanas`);

      for (let i = 0; i < group.itemCount; i++) {
        const img = document.createElement('img');
        img.src = group.asset || MANZANA_ASSET;
        img.alt = 'Manzana roja';
        img.className = 'object-img';
        img.width = 48;
        img.height = 48;
        groupDiv.appendChild(img);
      }

      container.appendChild(groupDiv);
    });
    container.onclick = () => {
      if (container.dataset.contextHinted === 'true') return;
      container.dataset.contextHinted = 'true';
      guide.notifyUserGesture();
      guide.speakInstruction('Mira los grupos: cada grupo tiene la misma cantidad.', { event: 'mostrarGrupos', returnState: GUIDE_STATES.PENSANDO });
    };
  }

  function renderHintInfo(hintInfo) {
    if (!hintInfo) return;
    const feedbackBox = document.getElementById('juego-feedback-box');
    if (feedbackBox) {
      feedbackBox.hidden = false;
      feedbackBox.className = `feedback-box feedback-hint hint-level-${hintInfo.level}`;
      feedbackBox.textContent = hintInfo.hintText;
    }
    const groupsContainer = document.getElementById('juego-groups-container');
    if (groupsContainer) {
      renderJuegoGroups(groupsContainer, hintInfo.groups, hintInfo.groupsAriaLabel);
      groupsContainer.hidden = false;
      groupsContainer.dataset.hintLevel = String(hintInfo.level);
    }
  }

  function renderRepresentationPanel(parent, representation, label) {
    if (!parent || !representation) return;
    const panel = document.createElement('div');
    panel.className = 'feedback-representation';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', label);
    const heading = document.createElement('p');
    heading.className = 'feedback-representation-label';
    heading.textContent = label;
    panel.appendChild(heading);
    const visual = document.createElement('div');
    visual.className = `feedback-visual feedback-visual-${representation.strategy}`;
    visual.setAttribute('aria-label', `${label}. ${representation.label}`);
    if (representation.strategy === 'sum') {
      visual.textContent = representation.sum;
    } else if (representation.strategy === 'count') {
      visual.textContent = `Cuenta: ${representation.count.join(', ')}`;
    } else if (representation.strategy === 'array') {
      visual.className += ' feedback-array';
      visual.style.gridTemplateColumns = `repeat(${representation.columns}, minmax(0, 1fr))`;
      for (let index = 0; index < representation.answer; index += 1) {
        const cell = document.createElement('span');
        cell.className = 'feedback-array-cell';
        cell.textContent = '●';
        cell.setAttribute('aria-label', `Fila ${Math.floor(index / representation.columns) + 1}, columna ${(index % representation.columns) + 1}`);
        visual.appendChild(cell);
      }
    } else {
      visual.className += ' feedback-groups';
      representation.groups.forEach((group) => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'item-group';
        groupDiv.setAttribute('aria-label', group.ariaLabel);
        for (let i = 0; i < group.itemCount; i += 1) {
          const img = document.createElement('img');
          img.src = MANZANA_ASSET;
          img.alt = 'Manzana roja';
          img.className = 'object-img';
          img.width = 40;
          img.height = 40;
          groupDiv.appendChild(img);
        }
        visual.appendChild(groupDiv);
      });
    }
    panel.appendChild(visual);
    parent.appendChild(panel);
  }

  function renderContextualFeedback(question, evalResult = {}) {
    const feedbackBox = document.getElementById('juego-feedback-box');
    const groupsContainer = document.getElementById('juego-groups-container');
    const otherButton = document.getElementById('btn-juego-other-form');
    if (!feedbackBox || !question) return;
    feedbackBox.hidden = false;
    feedbackBox.className = `feedback-box feedback-contextual ${evalResult.isCorrect ? 'feedback-success' : 'feedback-retry'}`;
    feedbackBox.textContent = '';
    if (!evalResult.isCorrect && question.attemptsCount === 1 && question.firstErrorFeedback) {
      const p = document.createElement('p');
      p.textContent = `Cuenta otra vez. ${question.firstErrorFeedback.text}`;
      feedbackBox.appendChild(p);
      if (groupsContainer) {
        groupsContainer.innerHTML = '';
        groupsContainer.hidden = false;
        renderRepresentationPanel(groupsContainer, question.firstErrorFeedback.correct, 'La pregunta se puede organizar así');
        if (question.firstErrorFeedback.selected) {
          renderRepresentationPanel(groupsContainer, question.firstErrorFeedback.selected, 'La opción elegida se puede organizar así');
        }
      }
    } else if (!evalResult.isCorrect) {
      const p = document.createElement('p');
      p.textContent = 'Puedes intentarlo otra vez con calma.';
      feedbackBox.appendChild(p);
      if (groupsContainer) {
        groupsContainer.innerHTML = '';
        groupsContainer.hidden = true;
      }
    } else if (evalResult.isCorrect) {
      feedbackBox.textContent = '¡Muy bien! Respuesta correcta.';
    }
    if (otherButton) {
      otherButton.hidden = !(question.support?.consecutiveErrors >= 2 && question.support?.reinforcement && !question.support?.alternativeShown);
    }
  }

  function showAlternativeSupport() {
    const q = currentRound?.questionRound?.questions[currentRound.questionRound.currentIndex];
    const panel = document.getElementById('juego-support-panel');
    if (!q || !panel) return;
    if (q.support?.alternativeShown) return;
    const reinforcement = q.support?.reinforcement || offerAlternativeSupport(q);
    if (!reinforcement) return;
    q.support.alternativeShown = true;
    if (sessionRecovery.current) sessionRecovery.transition('practice', {
      activityIndex: currentRound.questionRound.currentIndex,
      consecutiveErrors: q.support.consecutiveErrors,
      attempts: [{ index: q.index, count: q.attemptsCount }]
    });
    panel.hidden = false;
    panel.innerHTML = '';
    const title = document.createElement('h3');
    title.textContent = 'Otra forma';
    panel.appendChild(title);
    const copy = document.createElement('p');
    copy.textContent = 'Prueba una forma distinta. Esta práctica no cambia tus estrellas.';
    panel.appendChild(copy);
    const representation = reinforcement.representation;
    if (representation) renderRepresentationPanel(panel, representation, 'Representación alternativa');
    const commutative = createCommutativeRepresentation(q.a, q.b);
    if (commutative) renderRepresentationPanel(panel, commutative, 'Alternativa conmutativa');
    if (reinforcement.exercise) {
      const exercise = document.createElement('div');
      exercise.className = 'support-exercise';
      const prompt = document.createElement('p');
      prompt.textContent = reinforcement.exercise.prompt;
      exercise.appendChild(prompt);
      reinforcement.exercise.alternatives.forEach((option) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn btn-option support-exercise-option';
        button.textContent = String(option.value);
        button.addEventListener('click', () => {
          if (option.isCorrect) {
            exercise.querySelectorAll('button').forEach((item) => { item.disabled = true; });
          }
          prompt.textContent = option.isCorrect ? '¡Muy bien! Esta práctica está resuelta.' : 'Mira la representación y prueba otra opción.';
        });
        exercise.appendChild(button);
      });
      panel.appendChild(exercise);
    }
    const actions = document.createElement('div');
    actions.className = 'support-actions';
    const returnButton = document.createElement('button');
    returnButton.id = 'btn-feedback-return';
    returnButton.className = 'btn btn-primary';
    returnButton.type = 'button';
    returnButton.textContent = 'Volver a la pregunta';
    returnButton.addEventListener('click', () => {
      q.support.returnedFromReinforcement = true;
      panel.hidden = true;
      if (sessionRecovery.current) sessionRecovery.transition('practice', { activityIndex: currentRound.questionRound.currentIndex });
      renderCurrentQuestion(false);
    });
    const homeButton = document.createElement('button');
    homeButton.id = 'btn-feedback-home';
    homeButton.className = 'btn btn-link';
    homeButton.type = 'button';
    homeButton.textContent = 'Volver a niveles';
    homeButton.addEventListener('click', () => { q.support.returnedFromReinforcement = true; panel.hidden = true; navigateTo('inicio'); });
    actions.append(returnButton, homeButton);
    panel.appendChild(actions);
    guide.notifyUserGesture();
    guide.speakInstruction(copy.textContent, { event: 'refuerzoRonda', returnState: GUIDE_STATES.PENSANDO });
    returnButton.focus();
  }

  /**
   * Renderiza la pregunta actual en la vista de juego
   */
  function renderCurrentQuestion(shouldSpeak = false) {
    if (!currentRound || !currentRound.questionRound) return;
    const qRound = currentRound.questionRound;
    const currentQ = qRound.questions[qRound.currentIndex];
    if (!currentQ) return;
    learningHistory.startQuestion(currentQ.index);

    // 1. Progreso: "Pregunta 1 de 4", etc.
    const progressText = document.getElementById('game-progress-text');
    if (progressText) {
      progressText.textContent = `Pregunta ${currentQ.index + 1} de 4`;
    }

    // 2. Encabezado / Consigna
    const heading = document.getElementById('heading-juego');
    if (heading) {
      heading.textContent = currentQ.prompt;
    }

    const instructionText = document.getElementById('juego-instruction-text');
    if (instructionText) {
      instructionText.textContent = currentQ.instruction;
    }

    // 3. Mascota
    guide.setState(GUIDE_STATES.NORMAL);

    // 4. Limpiar caja de feedback
    const feedbackBox = document.getElementById('juego-feedback-box');
    if (feedbackBox) {
      feedbackBox.hidden = true;
      feedbackBox.textContent = '';
      feedbackBox.className = 'feedback-box';
    }
    const supportPanel = document.getElementById('juego-support-panel');
    if (supportPanel) supportPanel.hidden = true;
    const otherButton = document.getElementById('btn-juego-other-form');
    if (otherButton) otherButton.hidden = !(currentQ.support?.consecutiveErrors >= 2 && currentQ.support?.reinforcement && !currentQ.support?.alternativeShown);

    // 5. Grupos visuales
    const groupsContainer = document.getElementById('juego-groups-container');
    if (groupsContainer) {
      if (currentQ.hasVisualGroups || currentQ.hintShown) {
        renderJuegoGroups(groupsContainer, currentQ.groups, currentQ.groupsAriaLabel);
        groupsContainer.hidden = false;
      } else {
        groupsContainer.innerHTML = '';
        groupsContainer.hidden = true;
      }
    }

    // 6. Botón de pista
    const btnHint = document.getElementById('btn-juego-hint');
    if (btnHint) {
      if (currentQ.hintAvailable) {
        btnHint.hidden = false;
        btnHint.disabled = false;
      } else {
        btnHint.hidden = true;
      }
    }

    // 7. Botón de continuar / siguiente
    const btnContinue = document.getElementById('btn-juego-continue');
    if (btnContinue) {
      if (currentQ.isResolved) {
        btnContinue.hidden = false;
        btnContinue.textContent = (currentQ.index === 3) ? 'Ver fin de ronda' : 'Continuar';
      } else {
        btnContinue.hidden = true;
      }
    }

    // 8. Opciones de respuesta dinámicas
    const optionsGrid = document.getElementById('juego-options-grid');
    if (optionsGrid) {
      optionsGrid.innerHTML = '';

      currentQ.alternatives.forEach((alt) => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-option';
        btn.type = 'button';

        if (currentQ.modalidad === MODALITIES.PREGUNTA_5) {
          btn.setAttribute('data-option', String(alt.product));
          btn.setAttribute('data-operation', alt.label);
          btn.setAttribute('aria-label', alt.ariaLabel || alt.label);

          const span = document.createElement('span');
          span.className = 'option-operation';
          span.textContent = alt.label;
          btn.appendChild(span);
        } else {
          btn.setAttribute('data-option', String(alt.value));
          btn.setAttribute('aria-label', String(alt.value));

          const span = document.createElement('span');
          span.className = 'option-number';
          span.textContent = alt.label;
          btn.appendChild(span);
        }

        if (currentQ.isResolved) {
          btn.disabled = true;
          if (alt.isCorrect) {
            btn.classList.add('option-correct');
          }
        }

        btn.addEventListener('click', () => handleOptionSelect(alt, btn));
        optionsGrid.appendChild(btn);
      });
    }

    // 9. Locución si se solicita
    if (shouldSpeak) {
      const event = currentQ.modalidad === MODALITIES.PREGUNTA_5 ? 'inversa' : (currentQ.modalidad === MODALITIES.PREGUNTA_4 ? 'preguntaResultado' : 'pregunta');
      guide.speakInstruction(currentQ.spokenPrompt, { event, context: { a: currentQ.a, b: currentQ.b, producto: currentQ.product }, returnState: GUIDE_STATES.NORMAL });
    }
  }

  /**
   * Maneja la interacción con una opción de respuesta
   */
  function handleOptionSelect(option, btn) {
    if (!currentRound || !currentRound.questionRound) return;
    const qRound = currentRound.questionRound;
    const currentQ = qRound.questions[qRound.currentIndex];
    if (!currentQ || currentQ.isResolved) return;

    guide.notifyUserGesture();

    const evalResult = evaluateAnswer(qRound, option);
    const feedbackBox = document.getElementById('juego-feedback-box');
    const optionsGrid = document.getElementById('juego-options-grid');
    const btnContinue = document.getElementById('btn-juego-continue');

    // Quitar selección previa de otros botones
    if (optionsGrid) {
      const allBtns = optionsGrid.querySelectorAll('.btn-option');
      allBtns.forEach((b) => b.classList.remove('selected'));
    }
    btn.classList.add('selected');

    if (evalResult.isCorrect) {
      learningHistory.recordResolvedQuestion(currentQ);
      // Acierto
      btn.classList.add('option-correct');

      // Deshabilitar todas las opciones para evitar selecciones posteriores
      if (optionsGrid) {
        const allBtns = optionsGrid.querySelectorAll('.btn-option');
        allBtns.forEach((b) => {
          b.disabled = true;
        });
      }

      // La celebración ordinaria es inmediata y breve: texto + estado visual
      // + efecto WAV. Las narraciones Fola quedan reservadas para contenido,
      // pistas, hitos y cierre de ronda.
      guide.playEffect('acierto');
      guide.setState(GUIDE_STATES.CELEBRANDO);

      renderContextualFeedback(currentQ, evalResult);

      if (btnContinue) {
        btnContinue.hidden = false;
        btnContinue.textContent = evalResult.isLastQuestion ? 'Ver fin de ronda' : 'Continuar';
        btnContinue.focus();
      }
    } else {
      // Reintento no punitivo
      btn.classList.add('option-retry');

      guide.playEffect('intento');
      guide.setState(GUIDE_STATES.PENSANDO);
      guide.speakInstruction(currentQ.firstErrorFeedback?.text || GUIDE_SCRIPT.reintento, { event: 'ayudaReintentar', context: { a: currentQ.a, b: currentQ.b, producto: currentQ.product }, returnState: GUIDE_STATES.PENSANDO });

      renderContextualFeedback(currentQ, evalResult);
      // Solo un fallo de refuerzo después de la pista parcial revela la
      // explicación completa; el primer error conserva la ayuda progresiva.
      if (currentQ.hintLevel === 3) {
        renderHintInfo(revealHint(qRound, { reason: 'request' }));
      }
      if (currentQ.support?.consecutiveErrors >= 2) {
        const otherButton = document.getElementById('btn-juego-other-form');
        if (otherButton) otherButton.hidden = currentQ.support?.alternativeShown === true;
      }
    }
  }

  /**
   * Maneja el clic en el botón de pista
   */
  function handleHintClick() {
    if (!currentRound || !currentRound.questionRound) return;
    guide.notifyUserGesture();

    const hintInfo = revealHint(currentRound.questionRound);
    if (!hintInfo) return;

    guide.playEffect('clic');
    guide.setState(GUIDE_STATES.PENSANDO);

    renderHintInfo(hintInfo);
    if (currentRound.questionRound.questions[currentRound.questionRound.currentIndex].isResolved) {
      learningHistory.updateResolvedQuestion(currentRound.questionRound.questions[currentRound.questionRound.currentIndex]);
    }

    guide.speakInstruction(hintInfo.hintText, { event: 'pistaPasoPaso', context: { a: hintInfo.a, b: hintInfo.b, producto: hintInfo.a * hintInfo.b }, returnState: GUIDE_STATES.PENSANDO });
  }

  /**
   * Actualiza los estados visuales y de accesibilidad de las tarjetas de nivel en la vista Inicio
   */
  function updateLevelsView() {
    LEVELS_CATALOG.forEach((item) => {
      const btn = document.getElementById(`btn-level-${item.level}`);
      if (!btn) return;
      const unlocked = isLevelUnlocked(item.level, progressionState.highestUnlockedLevel);
      const titleEl = btn.querySelector('.level-title');
      if (titleEl) {
        titleEl.textContent = i18n.t('home.levels.title', { level: item.level }) ?? item.title;
      }

      if (unlocked) {
        btn.disabled = false;
        btn.removeAttribute('aria-disabled');
        btn.classList.remove('level-locked');
        btn.classList.add('level-unlocked');
        const domain = getTableDomainSummary(item.level, progressionState.tables?.[item.level] || {});
        const progress = btn.querySelector('.level-progress') || document.createElement('span');
        progress.className = 'level-progress';
        if (!progress.parentElement) btn.appendChild(progress);
        if (domain.mastered) {
          progress.textContent = i18n.fallback('home.levels.completed', 'Completada');
          btn.setAttribute('aria-label', i18n.t('home.levels.aria.completed', { level: item.level }) ?? `${item.ariaLabel}. Tabla completada`);
        } else if (domain.qualifyingRounds > 0 || domain.coveredFactors.length > 0) {
          progress.textContent = i18n.t('home.levels.inprogress', {
            current: domain.requirements.rounds.current,
            target: domain.requirements.rounds.target
          }) ?? `En progreso · ${domain.requirements.rounds.current}/${domain.requirements.rounds.target} rondas`;
          btn.setAttribute('aria-label', i18n.t('home.levels.aria.inprogress', { level: item.level }) ?? `${item.ariaLabel}. En progreso`);
        } else {
          progress.textContent = i18n.fallback('home.levels.available', 'Disponible');
          btn.setAttribute('aria-label', i18n.t('home.levels.aria.available', { level: item.level }) ?? `${item.ariaLabel}. Nivel disponible`);
        }
        const badge = btn.querySelector('.level-badge');
        if (badge) {
          badge.className = 'level-badge available-badge';
          badge.removeAttribute('aria-hidden');
          badge.textContent = domain.mastered
            ? i18n.fallback('home.levels.completed', 'Completada')
            : i18n.fallback('home.levels.available', 'Disponible');
        }
      } else {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.classList.remove('level-unlocked');
        btn.classList.add('level-locked');
        const domain = getTableDomainSummary(item.level, progressionState.tables?.[item.level] || {});
        const progress = btn.querySelector('.level-progress') || document.createElement('span');
        progress.className = 'level-progress';
        if (!progress.parentElement) btn.appendChild(progress);
        progress.textContent = domain.qualifyingRounds > 0 || domain.coveredFactors.length > 0
          ? (i18n.t('home.levels.inprogress', {
            current: domain.requirements.rounds.current,
            target: domain.requirements.rounds.target
          }) ?? `En progreso · ${domain.requirements.rounds.current}/${domain.requirements.rounds.target} rondas`)
          : '';
        btn.setAttribute('aria-label', i18n.t('home.levels.aria.locked', { level: item.level }) ?? `${item.ariaLabel}. Bloqueado`);
        const badge = btn.querySelector('.level-badge');
        if (badge) {
          badge.className = 'level-badge locked-badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = i18n.fallback('home.levels.locked', '🔒 Bloqueado');
        }
      }
    });

    const banner = document.getElementById('storage-status-banner');
    if (banner) {
      if (progressionLoadResult.warning) {
        banner.hidden = false;
        banner.textContent = progressionLoadResult.warning;
      } else {
        banner.hidden = true;
        banner.textContent = '';
      }
    }
  }

  /**
   * Maneja el clic en el botón Continuar / Ver fin de ronda
   */
  function handleContinueClick() {
    if (!currentRound || !currentRound.questionRound) return;
    guide.notifyUserGesture();
    guide.playEffect('clic');

    const adv = advanceRound(currentRound.questionRound);
    if (adv.isFinished) {
      navigateTo('fin', { speak: true });
    } else {
      renderCurrentQuestion(true);
    }
  }

  /**
   * Renderiza las cuatro posiciones de estrellas premio de forma accesible
   */
  function renderFinStars(container, summary) {
    if (!container) return;
    container.innerHTML = '';

    const firstAttempts = summary && Array.isArray(summary.firstAttemptCorrect)
      ? summary.firstAttemptCorrect
      : (summary && Number.isInteger(summary.firstAttemptSuccesses)
        ? Array.from({ length: 4 }, (_, idx) => idx < summary.firstAttemptSuccesses)
        : [false, false, false, false]);

    firstAttempts.forEach((isEarned, idx) => {
      const qNum = idx + 1;
      const slot = document.createElement('div');
      slot.className = `star-slot ${isEarned ? 'star-slot-earned' : 'star-slot-unearned'}`;
      slot.setAttribute('data-star-index', String(qNum));
      slot.setAttribute('data-earned', String(Boolean(isEarned)));

      const img = document.createElement('img');
      img.src = 'assets/icons/estrella-premio.svg';
      img.alt = isEarned ? `Pregunta ${qNum}: estrella obtenida` : `Pregunta ${qNum}: sin estrella`;
      img.className = `star-icon ${isEarned ? 'star-icon-earned' : 'star-icon-unearned'}`;
      img.width = 56;
      img.height = 56;
      slot.appendChild(img);

      const badge = document.createElement('span');
      badge.className = `star-badge ${isEarned ? 'star-badge-earned' : 'star-badge-unearned'}`;
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = isEarned ? '★ Obtenida' : '☆ Sin estrella';
      slot.appendChild(badge);

      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = isEarned
        ? `Pregunta ${qNum}: estrella obtenida al primer intento`
        : `Pregunta ${qNum}: no obtenida al primer intento`;
      slot.appendChild(sr);

      container.appendChild(slot);
    });
  }

  /**
   * Renderiza el resumen accesible en la vista Fin de ronda (0..4 aciertos)
   */
  function renderFinView(summary, progressionResult) {
    lastFinSummary = summary;
    lastFinProgressionResult = progressionResult;
    const currentLevel = currentRound ? currentRound.level : 1;
    const nextLevel = currentLevel + 1;

    renderTransitionOffer(currentLevel);
    const appleFinish = summary?.mode === 'adventure' && enteredFromWorldMap;
    document.getElementById('view-fin')?.classList.toggle('mm-fin', appleFinish);
    document.getElementById('btn-fin-repeat').hidden = appleFinish;

    const starsContainer = document.getElementById('fin-stars-container');
    const starsCount = document.getElementById('fin-stars-count');
    const scoreText = document.getElementById('fin-score-text');
    const domainText = document.getElementById('fin-domain-summary');
    const pendingText = document.getElementById('fin-pending-factors');
    const unlockText = document.getElementById('fin-unlock-text');
    const heading = document.getElementById('heading-fin');
    const message = document.getElementById('fin-summary-message');

    if (summary?.mode === 'adventure') {
      const btnNext = document.getElementById('btn-fin-next');
      const nextApple = enteredFromWorldMap && readTabla1Coverage(contextStorage, appleNamespace());
      if (btnNext) {
        btnNext.hidden = nextApple?.stage !== 'learning';
        if (!btnNext.hidden) {
          btnNext.textContent = earlyAppleText('continuewith', { factor: nextApple.learningFactor });
          btnNext.setAttribute('aria-label', btnNext.textContent);
        }
      }
      if (starsContainer) { starsContainer.replaceChildren(); starsContainer.hidden = true; }
      if (domainText) domainText.hidden = true;
      if (pendingText) pendingText.hidden = true;
      if (unlockText) unlockText.hidden = true;
      if (heading) heading.textContent = adventureText('fin.adventure.heading', {}, '¡Aventura completada!');
      if (!summary.hasReliableEvidence) {
        if (message) message.textContent = adventureText('fin.adventure.message.neutral', {}, '¡Muy bien! Gracias por jugar Aventura.');
        if (starsCount) starsCount.hidden = true;
        if (scoreText) scoreText.hidden = true;
      } else {
        if (message) message.textContent = adventureText('fin.adventure.message', {}, '¡Muy bien! Terminaste tu recorrido de Aventura.');
        if (starsCount) {
          starsCount.hidden = false;
          starsCount.textContent = adventureText('fin.adventure.completed.count', { completed: summary.completedRequired, total: summary.totalRequired }, `${summary.completedRequired} de ${summary.totalRequired} retos completados`);
        }
        if (scoreText) {
          if (summary.firstAttemptCorrect !== null) {
            scoreText.hidden = false;
            scoreText.textContent = adventureText('fin.adventure.firstattempt.count', { count: summary.firstAttemptCorrect, total: summary.totalRequired }, `Aciertos al primer intento: ${summary.firstAttemptCorrect} de ${summary.totalRequired}`);
          } else {
            scoreText.hidden = true;
          }
        }
      }
      if (appleFinish) {
        makeSpokenText(document.getElementById('view-fin'), '#heading-fin,#fin-summary-message', i18n.effectiveLocale(), () => {
          if(currentView!=='fin'||(guide.currentAudio&&!guide.currentAudio.paused))return;
          guide.notifyUserGesture();
          guide.speakInstruction(message?.textContent||heading?.textContent, {
            event:'closing:end', editorialOnly:true, returnState:GUIDE_STATES.CELEBRANDO
          });
        });
        const finalRound = nextApple.reviewCoveredFactors.length === 10;
        if (heading) heading.textContent = earlyAppleText(finalRound ? 'questworlddone' : 'questsectiondone');
        if (message) message.textContent = finalRound ? '' : earlyAppleText('questnextsection');
        const home = document.getElementById('btn-fin-home');
        if (home && finalRound) home.textContent = adventureText('celebration.continue', {}, 'Continuar');
        if (finalRound) {
          if (starsCount) starsCount.hidden = true;
          if (scoreText) scoreText.hidden = true;
        }
      }
      return { stars: summary.completedRequired || 0, spokenText: message?.textContent || heading?.textContent || '' };
    }

    if (starsContainer) starsContainer.hidden = false;
    if (starsCount) starsCount.hidden = false;
    if (scoreText) scoreText.hidden = false;
    if (domainText) domainText.hidden = false;

    const stars = summary ? Number(summary.firstAttemptSuccesses) || 0 : 0;

    // 1. Cuatro posiciones de estrella premio
    if (starsContainer) {
      renderFinStars(starsContainer, summary);
    }

    // 2. Conteo visible de estrellas
    if (starsCount) {
      starsCount.textContent = adventureText('fin.stars.count', { stars }, `${stars} de 4 estrellas`);
    }

    // 3. Resumen accesible de aciertos al primer intento
    if (scoreText) {
      scoreText.textContent = adventureText('fin.score.text', { stars }, `Aciertos al primer intento: ${stars} de 4`);
    }

    const domain = progressionResult?.domain || getTableDomainSummary(
      currentLevel,
      progressionState.tables?.[currentLevel] || {}
    );
    if (domainText) {
      domainText.textContent = adventureText('fin.domain.summary', { current: domain.requirements.rounds.current, target: domain.requirements.rounds.target }, `Rondas válidas: ${domain.requirements.rounds.current} de ${domain.requirements.rounds.target}.`);
      if (currentLevel !== 1 && !domain.mastered) {
        domainText.textContent += adventureText('fin.domain.pending', { count: domain.pendingFactors.length }, ` Factores pendientes: ${domain.pendingFactors.length}.`);
      }
    }
    if (pendingText) {
      pendingText.textContent = domain.pendingFactors.length
        ? adventureText('fin.factors.missing', { factors: domain.pendingFactors.join(', ') }, `Faltan los factores: ${domain.pendingFactors.join(', ')}.`)
        : adventureText('fin.factors.complete', {}, 'Todos los factores necesarios están cubiertos.');
      pendingText.hidden = currentLevel === 1 || domain.mastered || domain.pendingFactors.length === 0;
    }

    // 4. Encabezado, mensaje positivo y locución hablada según estrellas
    let spokenText = '';

    if (stars === 4) {
      if (heading) heading.textContent = adventureText('fin.heading.four', {}, '¡Fantástico!');
      if (message) message.textContent = adventureText('fin.message.four', {}, '¡Excelente trabajo! Acertaste todas al primer intento.');
      spokenText = message?.textContent || '';
    } else if (stars === 3) {
      if (heading) heading.textContent = adventureText('fin.heading.three', {}, '¡Muy bien hecho!');
      if (progressionResult?.unlockedNewLevel && nextLevel <= MAX_LEVEL) {
        if (message) message.textContent = adventureText('fin.message.three.unlocked', {}, '¡Muy bien hecho! Desbloqueaste el siguiente nivel.');
        spokenText = message?.textContent || '';
      } else {
        if (message) message.textContent = adventureText('fin.message.three.default', {}, '¡Muy bien hecho! Puedes repetir o practicar otra tabla disponible.');
        spokenText = message?.textContent || '';
      }
    } else if (stars === 2) {
      if (heading) heading.textContent = adventureText('fin.heading.effort', {}, '¡Buen esfuerzo!');
      if (message) message.textContent = adventureText('fin.message.two', {}, '¡Buen esfuerzo! Puedes repetir la ronda para ganar más estrellas.');
      spokenText = message?.textContent || '';
    } else if (stars === 1) {
      if (heading) heading.textContent = adventureText('fin.heading.effort', {}, '¡Buen esfuerzo!');
      if (message) message.textContent = adventureText('fin.message.one', {}, '¡Buen esfuerzo! Gracias por participar. Puedes repetir la ronda cuando quieras.');
      spokenText = message?.textContent || '';
    } else {
      // 0 de 4
      if (heading) heading.textContent = adventureText('fin.heading.effort', {}, '¡Buen esfuerzo!');
      if (message) message.textContent = adventureText('fin.message.zero', {}, '¡Buen esfuerzo! Gracias por jugar y participar. Puedes repetir la ronda cuando quieras.');
      spokenText = message?.textContent || '';
    }

    // 5. Mensaje de desbloqueo si aplica
    const result = progressionResult || (currentRound ? currentRound._progressionResult : null);

    const rewardStatus = document.getElementById('fin-reward-status');
    if (rewardStatus) {
      const rewardState = rewardStore.read();
      const translatedStatus = i18n.t('rewards.status', { count: rewardState.badges.length });
      rewardStatus.textContent = translatedStatus === undefined
        ? `${rewardState.badges.length} logro(s) guardado(s).`
        : translatedStatus;
      rewardStatus.hidden = false;
    }

    if (result && result.unlockedNewLevel && result.nextLevel) {
      if (unlockText) {
        unlockText.hidden = false;
        unlockText.textContent = adventureText('fin.unlock.level', { level: result.nextLevel }, `🌟 ¡Desbloqueaste el Nivel ${result.nextLevel}!`);
      }
    } else {
      if (unlockText) {
        unlockText.hidden = true;
        unlockText.textContent = '';
      }
    }

    // 6. Botón de Siguiente nivel: solo si existe y está desbloqueado.
    const btnNext = document.getElementById('btn-fin-next');
    if (btnNext) {
      // Invariante de MVP: nunca ofrecer un Nivel 5
      if (nextLevel <= MAX_LEVEL && domain.mastered && isLevelUnlocked(nextLevel, progressionState.highestUnlockedLevel)) {
        btnNext.hidden = false;
        btnNext.textContent = adventureText('fin.next.action', {}, 'Siguiente nivel');
        btnNext.setAttribute('aria-label', adventureText('fin.next.aria', { table: getLevelConfig(nextLevel).table }, `Siguiente nivel: Tabla del ${getLevelConfig(nextLevel).table}`));
      } else {
        btnNext.hidden = true;
      }
    }

    return { spokenText, stars };
  }

  function transitionElements() {
    return {
      offer: document.getElementById('transition-challenge-offer'),
      activity: document.getElementById('transition-challenge-activity'),
      prompt: document.getElementById('transition-challenge-prompt'),
      representation: document.getElementById('transition-challenge-representation'),
      options: document.getElementById('transition-challenge-options'),
      feedback: document.getElementById('transition-challenge-feedback'),
      demo: document.getElementById('transition-challenge-demo'),
      help: document.getElementById('btn-transition-help'),
      retry: document.getElementById('btn-transition-retry')
    };
  }

  function renderTransitionOffer(table) {
    const elements = transitionElements();
    if (!elements.offer) return;
    transitionChallenge = null;
    transitionCoordinator = null;
    elements.offer.hidden = !Number.isInteger(table) || table >= MAX_LEVEL;
    elements.activity.hidden = true;
    if (!elements.offer.hidden) {
      const target = table + 1;
      const copy = elements.offer.querySelector('[data-transition-target]');
      if (copy) copy.textContent = `Conecta la tabla ${table} con la tabla ${target}.`;
    }
  }

  function renderTransitionActivity() {
    const elements = transitionElements();
    const state = transitionCoordinator?.snapshot();
    const activity = transitionChallenge?.activities[state?.activityIndex];
    if (!elements.activity || !activity || !state) return;
    elements.offer.hidden = true;
    elements.activity.hidden = false;
    elements.prompt.textContent = activity.prompt || `Completa: ${activity.terms?.join(', ')}`;
    elements.representation.textContent = activity.representation || activity.orientation || `Reto ${state.activityIndex + 1} de 4`;
    elements.options.innerHTML = '';
    (activity.options || activity.alternatives || []).forEach((value) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'btn btn-option'; button.textContent = String(value);
      button.setAttribute('aria-label', `Responder ${value}`);
      button.addEventListener('click', () => answerTransition(Number(value)));
      elements.options.appendChild(button);
    });
    elements.feedback.hidden = true;
    elements.help.hidden = false;
    elements.retry.hidden = true;
    if (transitionChallenge.demonstration && state.demonstrationSeen === false) {
      elements.demo.hidden = false;
      elements.demo.textContent = `Demostración del siguiente objetivo: ${transitionChallenge.demonstration.narrationText}`;
    } else elements.demo.hidden = true;
    elements.options.querySelector('button')?.focus();
  }

  function startTransitionChallenge() {
    if (!currentRound) return;
    transitionChallenge = createTransitionChallenge({ table: currentRound.level, seed: `transition-${currentRound.questionRound?.plan?.seed || currentRound.level}` });
    transitionCoordinator = createTransitionCoordinator({ challenge: transitionChallenge, storage: contextStorage });
    const recovered = transitionCoordinator.recover();
    if (recovered.status !== 'active') transitionCoordinator.restart();
    renderTransitionActivity();
    guide.speakInstruction('Este reto es opcional y no cambia tus estrellas.', { event: 'retoTransicion', returnState: GUIDE_STATES.NORMAL });
  }

  function answerTransition(value) {
    if (!transitionCoordinator) return;
    const result = transitionCoordinator.answer(value);
    const elements = transitionElements();
    if (!result.correct) {
      elements.feedback.hidden = false;
      elements.feedback.textContent = 'Puedes intentarlo otra vez con calma. Pide una ayuda si la necesitas.';
      elements.retry.hidden = false;
      return;
    }
    if (result.state.status === 'completed') {
      elements.feedback.hidden = false;
      elements.feedback.textContent = '¡Reto completado! Tus estrellas y tu progreso siguen iguales.';
      elements.options.innerHTML = ''; elements.help.hidden = true; elements.retry.hidden = true; elements.demo.hidden = true;
      return;
    }
    renderTransitionActivity();
  }

  function helpTransition() {
    if (!transitionCoordinator) return;
    const state = transitionCoordinator.help();
    const activity = transitionChallenge.activities[state.activityIndex];
    const elements = transitionElements();
    renderTransitionActivity();
    elements.feedback.hidden = false;
    elements.feedback.textContent = activity.representation || activity.explanation || 'Mira los grupos y cuenta con calma.';
  }

  function leaveTransition(status = 'abandoned') {
    if (transitionCoordinator) status === 'skipped' ? transitionCoordinator.skip() : transitionCoordinator.abandon();
    const elements = transitionElements();
    if (elements.activity) elements.activity.hidden = true;
    if (elements.offer) elements.offer.hidden = currentRound?.level >= MAX_LEVEL;
  }

  /**
   * Conmuta el estado de sonido y actualiza el botón de la cabecera
   */
  function toggleSound() {
    const isEnabled = guide.toggleSound();
    progressionState.soundEnabled = isEnabled;
    const saveRes = saveProgressionState(progressionState, contextStorage);
    if (!saveRes.success && saveRes.warning) {
      progressionLoadResult.warning = saveRes.warning;
      updateLevelsView();
    }
    syncSoundToggleButton(isEnabled);
  }

  /**
   * Sincroniza los atributos visuales y de accesibilidad del botón de sonido
   */
  function syncSoundToggleButton(isEnabled) {
    const btn = document.getElementById('btn-sound-toggle');
    if (!btn) return;

    btn.setAttribute('aria-pressed', String(isEnabled));
    const label = i18n.fallback(isEnabled ? 'accessibility.soundon' : 'accessibility.soundoff', isEnabled ? 'Silenciar sonido' : 'Activar sonido');
    const title = i18n.fallback(isEnabled ? 'accessibility.sound.status.on' : 'accessibility.sound.status.off', isEnabled ? 'Sonido activado' : 'Sonido silenciado');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', title);

    const iconSpan = btn.querySelector('.sound-icon');
    if (iconSpan) {
      iconSpan.textContent = isEnabled ? '🔊' : '🔇';
    }
    const status = document.getElementById('sound-status');
    if (status) status.textContent = title;
  }

  function syncRepeatButton(id, key) {
    const button = document.getElementById(id);
    if (!button) return;
    const label = i18n.fallback(key, key.endsWith('explanation') ? 'Repetir explicación' : 'Repetir consigna');
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    const described = button.getAttribute('aria-describedby');
    const status = described ? document.getElementById(described) : null;
    if (status) status.textContent = label;
  }

  function syncSoundControls(isEnabled = guide.isSoundEnabled()) {
    syncSoundToggleButton(isEnabled);
    syncRepeatButton('btn-aprende-sound', 'accessibility.repeat.explanation');
    syncRepeatButton('btn-juego-sound', 'accessibility.repeat.instruction');
  }

  /**
   * Inicializa los escuchadores de eventos del shell y las cuatro vistas
   */
  function initApp() {
    const initializationDelay = Math.max(0, Number(window.__MULTIPLO_INIT_DELAY_MS__) || 0);
    if (initializationDelay > 0 && !window.__MULTIPLO_INIT_DELAY_CONSUMED__) {
      window.__MULTIPLO_INIT_DELAY_CONSUMED__ = true;
      setEntryReadiness(false);
      setTimeout(() => initApp(), initializationDelay);
      return;
    }
    if (entryReady) return;
    document.addEventListener('visibilitychange', () => {
      const visible = document.visibilityState !== 'hidden';
      if (!visible) { learningHistory.pause(); sessionRecovery.handleVisibility(false); }
      else { learningHistory.resume(); sessionRecovery.handleVisibility(true); }
    });
    window.addEventListener('pagehide', () => { learningHistory.pause(); sessionRecovery.persist(); });
    window.addEventListener('pageshow', () => { learningHistory.resume(); sessionRecovery.handleVisibility(true); });

    // Sincronizar estado inicial del botón de sonido según preferencia persistida
    progressionState.soundEnabled = true;
    guide.setSoundEnabled(true);
    syncSoundControls(guide.isSoundEnabled());
    void guide.preloadEditorialManifest();

    // Actualizar visualmente la disponibilidad de los niveles
    updateLevelsView();
    const adventureButton = document.getElementById('btn-adventure-start');
    if (adventureButton) adventureButton.hidden = false;
    initIdentitySurface();

    // 1. Navegación desde Inicio
    const btnStart = document.getElementById('btn-start-game');
    if (btnStart) {
      btnStart.addEventListener('click', beginChildEntry);
    }

    document.getElementById('btn-adventure-start')?.addEventListener('click', beginChildEntry);
    document.getElementById('btn-cover-play')?.addEventListener('click', () => {
      if (!entryReady || currentView !== 'portada') return;
      guide.notifyUserGesture();
      navigateTo('mapa');
    });
    document.getElementById('btn-world-apple')?.addEventListener('click', () => {
      if (currentView !== 'mapa') return;
      guide.notifyUserGesture();
      enteredFromWorldMap = true;
      const completed = appleCompleted();
      worldEntry = {id:'apple', completed};
      appleReplay = completed;
      if (appleReplay) {
        const replayKey = getTabla1CoverageStorageKey(appleNamespace());
        if (readTabla1Coverage(contextStorage, appleNamespace()).reviewCoveredFactors.length === 10) {
          contextStorage.removeItem(replayKey);
          sessionRecovery.explicitExit();
        }
      }
      startAppleWorld();
    });
    const wheelsMount = document.getElementById('wheels-world-content');
    if (wheelsMount) {
      wheelsWorld = createWheelsWorld({
        mount: wheelsMount, storage: {
          getItem: key => contextStorage.getItem(authContext.get().profileId ? key + ':profile:' + authContext.get().profileId : key),
          setItem: (key,value) => contextStorage.setItem(authContext.get().profileId ? key + ':profile:' + authContext.get().profileId : key,value),
        }, getLocale: () => i18n.effectiveLocale(),
        onExit: () => navigateTo('mapa', { preserveSession: true }),
        effect: (name) => guide.playEffect(name),
        sceneEffect: (name) => guide.playSceneEffect(name),
        onGesture: () => guide.notifyUserGesture(),
        narrationPlaying: () => Boolean(guide.currentAudio && !guide.currentAudio.paused),
        speak: (text, options) => guide.speakInstruction(text, {
          event: 'wheels:instruction', editorialOnly: true, returnState: GUIDE_STATES.NORMAL, ...options
        })
      });
      document.getElementById('world-wheels-reveal')?.addEventListener('click', () => {
        if (currentView !== 'mapa') return;
        guide.notifyUserGesture();
        worldEntry = {id:'wheels', completed:wheelsWorld.completed()};
        navigateTo('ruedas');
        wheelsWorld.activate({replay:worldEntry.completed});
      });
    }
    const trioMount = document.getElementById('trio-world-content');
    if (trioMount) {
      trioWorld = createTrioWorld({
        mount:trioMount, storage:{
          getItem:key=>contextStorage.getItem(authContext.get().profileId ? key + ':profile:' + authContext.get().profileId : key),
          setItem:(key,value)=>contextStorage.setItem(authContext.get().profileId ? key + ':profile:' + authContext.get().profileId : key,value),
        }, getLocale:() => i18n.effectiveLocale(),
        onExit: () => navigateTo('mapa', {preserveSession:true}),
        effect: name => guide.playEffect(name),
        sceneEffect: name => guide.playSceneEffect(name),
        hasAudio: (id, locale, text) => guide.hasEditorialClip(id, locale, text),
        prepareAudio: () => guide.preloadEditorialManifest(),
        cancel: () => guide.cancelSpeech?.(),
        onGesture: () => guide.notifyUserGesture(),
        narrationPlaying: () => Boolean(guide.currentAudio && !guide.currentAudio.paused),
        speak: (text,options) => guide.speakInstruction(text, {
          event:'trio:instruction', editorialOnly:true, returnState:GUIDE_STATES.NORMAL, ...options
        }),
      });
      document.getElementById('btn-world-trio')?.addEventListener('click', () => {
        if (currentView !== 'mapa') return;
        guide.notifyUserGesture();
        worldEntry = {id:'trio', completed:trioWorld.completed()};
        navigateTo('trio');
        trioWorld.activate({replay:worldEntry.completed});
      });
    }
    const mapRoot = document.getElementById('view-mapa');
    if (mapRoot) worldMap = createWorldMap({
      root:mapRoot, getLocale:() => i18n.effectiveLocale(),
      worlds:[
        {id:'apple', selector:'#btn-world-apple', available:() => true, completed:appleCompleted},
        {id:'wheels', selector:'#world-wheels-reveal', available:() => Boolean(wheelsWorld), completed:() => wheelsWorld?.completed()},
        {id:'trio', selector:'#btn-world-trio', available:() => Boolean(trioWorld), completed:() => trioWorld?.completed()},
      ],
    });
    const advanceButton = document.getElementById('btn-adventure-next');
    if (advanceButton) {
      let pending = null;
      let consumedTouch = false;
      let advancePressed = false;
      // A new physical pointer sequence (not the mouse click synthesized from
      // a touch) unlocks the button for the next deliberate activation.
      document.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' || !event.sourceCapabilities?.firesTouchEvents) { consumedTouch = false; advancePressed = false; }
      }, true);
      // Continue can redraw the activity on touch pointerup. Chromium may still
      // emit the compatibility click on a button in the newly drawn activity.
      // Consume it before that button handles it, not just on Continue itself.
      document.addEventListener('click', event => {
        if (!consumedTouch || (event.detail === 0 && event.pointerType !== 'touch'
          && !event.sourceCapabilities?.firesTouchEvents)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
      const advance = () => { guide.notifyUserGesture(); guide.playEffect('clic'); advanceAdventure(); };
      advanceButton.addEventListener('pointerdown', event => {
        advancePressed = event.isPrimary && event.button === 0;
        if (event.pointerType === 'touch' && advancePressed && advanceButton.closest('.mm-clean')) {
          pending = { id:event.pointerId, x:event.clientX, y:event.clientY };
        }
      });
      advanceButton.addEventListener('pointercancel', () => { pending = null; });
      advanceButton.addEventListener('pointerup', event => {
        if (!pending || pending.id !== event.pointerId) return;
        const tap = pending; pending = null;
        if (advanceButton.disabled || Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 12
          || !advanceButton.contains(document.elementFromPoint(event.clientX, event.clientY))) return;
        consumedTouch = true;
        event.preventDefault();
        advance();
      });
      advanceButton.addEventListener('click', event => {
        if (event.detail > 0 && (consumedTouch || (enteredFromWorldMap && !advancePressed))) return;
        advancePressed = false;
        advance();
      });
    }
    document.getElementById('btn-adventure-skip')?.addEventListener('click', () => {
      guide.notifyUserGesture(); advanceAdventure({ skip: true });
    });
    const exitAdventure = document.getElementById('btn-adventure-exit');
    let exitPressed = false;
    document.addEventListener('pointerdown', () => { exitPressed = false; }, true);
    exitAdventure?.addEventListener('pointerdown', event => {
      exitPressed = event.isPrimary && event.button === 0 &&
        (event.pointerType === 'touch' || !event.sourceCapabilities?.firesTouchEvents);
    });
    exitAdventure?.addEventListener('pointercancel', () => { exitPressed = false; });
    exitAdventure?.addEventListener('click', event => {
      // Keep keyboard / assistive activation, but ignore a pointer click
      // retargeted here from a different control after a mobile redraw.
      if (enteredFromWorldMap && event.detail > 0 && !exitPressed) return;
      exitPressed = false;
      guide.notifyUserGesture(); sessionRecovery.handleVisibility(false);
      navigateTo(enteredFromWorldMap ? 'mapa' : 'inicio', { preserveSession: true });
    });

    const groupingEntry = document.getElementById('btn-grouping-practice');
    groupingEntry?.addEventListener('click', () => {
      guide.notifyUserGesture(); guide.playEffect('clic'); showGroupingMode();
      groupingState = createGroupingState({ a: currentRound?.a || 3, b: currentRound?.b || 2, initialItems: 0 });
      navigateTo('practica', { speak: true });
    });
    document.getElementById('btn-optional-practice')?.addEventListener('click', () => {
      guide.notifyUserGesture(); guide.playEffect('clic'); showOptionalMode(); navigateTo('practica', { speak: true });
    });
    document.getElementById('btn-optional-back')?.addEventListener('click', () => { guide.notifyUserGesture(); navigateTo('inicio'); });
    document.getElementById('btn-optional-back-catalog')?.addEventListener('click', () => { optionalActivity = null; const catalog = document.getElementById('optional-practice-catalog'); renderOptionalCatalog(catalog, startOptionalActivity); renderAdventureCatalog(catalog, startCatalogActivity); catalog.hidden = false; document.getElementById('optional-practice-activity').hidden = true; document.getElementById('btn-optional-back').hidden = false; });
    document.getElementById('btn-optional-retry')?.addEventListener('click', () => { renderOptionalActivity(); guide.speakInstruction(optionalActivity.objective, { event: 'minijuegoOpcional', returnState: GUIDE_STATES.NORMAL }); });
    document.getElementById('btn-transition-start')?.addEventListener('click', startTransitionChallenge);
    document.getElementById('btn-transition-skip')?.addEventListener('click', () => leaveTransition('skipped'));
    document.getElementById('btn-transition-abandon')?.addEventListener('click', () => leaveTransition('abandoned'));
    document.getElementById('btn-transition-help')?.addEventListener('click', helpTransition);
    document.getElementById('btn-transition-retry')?.addEventListener('click', renderTransitionActivity);

    document.getElementById('btn-grouping-orientation')?.addEventListener('click', () => {
      groupingState = toggleGroupingOrientation(groupingState); renderGroupingView();
      speakGrouping(groupingState.orientation === 'rows' ? 'Ahora mostramos filas y columnas.' : 'Ahora mostramos columnas y filas. El total no cambia.');
    });
    document.getElementById('btn-grouping-check')?.addEventListener('click', () => { guide.notifyUserGesture(); checkGrouping(); });
    document.getElementById('btn-grouping-reset')?.addEventListener('click', () => { groupingState = resetGrouping(groupingState); renderGroupingView(); speakGrouping('Empezamos de nuevo.'); });
    for (const id of ['grouping-target-a', 'grouping-target-b']) {
      const select = document.getElementById(id);
      if (select) {
        for (let value = 1; value <= 10; value += 1) {
          const option = document.createElement('option');
          option.value = String(value);
          option.textContent = String(value);
          select.appendChild(option);
        }
        select.addEventListener('change', () => {
          const a = Number(document.getElementById('grouping-target-a')?.value);
          const b = Number(document.getElementById('grouping-target-b')?.value);
          groupingState = setGroupingTarget(groupingState, a, b);
          renderGroupingView();
        });
      }
    }
    document.getElementById('btn-grouping-back')?.addEventListener('click', () => { guide.notifyUserGesture(); navigateTo('inicio'); });

    const btnWelcomeContinue = document.getElementById('btn-welcome-continue');
    if (btnWelcomeContinue) {
      btnWelcomeContinue.addEventListener('click', () => {
        guide.notifyUserGesture();
        finishWelcome(welcomeToken);
      });
    }

    // Handlers unificados de niveles 1..4 (reemplazan el handler estático exclusivo del Nivel 1)
    LEVELS_CATALOG.forEach((item) => {
      const btn = document.getElementById(`btn-level-${item.level}`);
      if (btn) {
        btn.addEventListener('click', () => {
          if (!isLevelUnlocked(item.level, progressionState.highestUnlockedLevel)) {
            return;
          }
          guide.notifyUserGesture();
          guide.playEffect('clic');
          startNewRound(item.level);
          navigateTo('aprende', { speak: true });
        });
      }
    });

    // 2. Navegación desde Aprende
    const btnAprendeContinue = document.getElementById('btn-aprende-continue');
    if (btnAprendeContinue) {
      btnAprendeContinue.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        navigateTo('juego', { speak: true });
      });
    }

    const btnAprendeBack = document.getElementById('btn-aprende-back');
    if (btnAprendeBack) {
      btnAprendeBack.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        navigateTo('inicio');
      });
    }

    const btnAprendeSound = document.getElementById('btn-aprende-sound');
    if (btnAprendeSound) {
      btnAprendeSound.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        guide.repeatLastInstruction();
      });
    }

    // 3. Navegación desde Juego
    const btnJuegoContinue = document.getElementById('btn-juego-continue');
    if (btnJuegoContinue) {
      btnJuegoContinue.addEventListener('click', handleContinueClick);
    }

    const btnJuegoBack = document.getElementById('btn-juego-back');
    if (btnJuegoBack) {
      btnJuegoBack.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        navigateTo('inicio');
      });
    }

    const btnJuegoSound = document.getElementById('btn-juego-sound');
    if (btnJuegoSound) {
      btnJuegoSound.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        guide.repeatLastInstruction();
      });
    }

    const btnJuegoHint = document.getElementById('btn-juego-hint');
    if (btnJuegoHint) {
      btnJuegoHint.addEventListener('click', handleHintClick);
    }

    document.getElementById('btn-juego-other-form')?.addEventListener('click', showAlternativeSupport);

    // 4. Navegación desde Fin de ronda
    const btnFinNext = document.getElementById('btn-fin-next');
    if (btnFinNext) {
      btnFinNext.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        const nextApple = enteredFromWorldMap && lastFinSummary?.mode === 'adventure'
          && readTabla1Coverage(contextStorage, appleNamespace());
        if (nextApple?.stage === 'learning') {
          sessionRecovery.explicitExit();
          startAppleWorld();
          return;
        }
        const currentLevel = currentRound ? currentRound.level : 1;
        const nextLevel = currentLevel + 1;
        if (nextLevel <= MAX_LEVEL && isLevelUnlocked(nextLevel, progressionState.highestUnlockedLevel)) {
          startNewRound(nextLevel);
          navigateTo('aprende', { speak: true });
        }
      });
    }

    const btnFinRepeat = document.getElementById('btn-fin-repeat');
    if (btnFinRepeat) {
      btnFinRepeat.addEventListener('click', () => {
        guide.notifyUserGesture();
        guide.playEffect('clic');
        const nextLevel = currentRound ? currentRound.level : 1;
        startNewRound(nextLevel);
        navigateTo('aprende', { speak: true });
      });
    }

    const btnFinHome = document.getElementById('btn-fin-home');
    if (btnFinHome) {
      let finHomePressed = false;
      document.addEventListener('pointerdown', () => { finHomePressed = false; }, true);
      btnFinHome.addEventListener('pointerdown', event => { finHomePressed = event.isPrimary && event.button === 0; });
      btnFinHome.addEventListener('pointercancel', () => { finHomePressed = false; });
      btnFinHome.addEventListener('click', event => {
        if (enteredFromWorldMap && event.detail > 0 && !finHomePressed) return;
        finHomePressed = false;
        guide.notifyUserGesture();
        guide.playEffect('clic');
        updateLevelsView();
        navigateTo(enteredFromWorldMap ? 'mapa' : 'inicio');
      });
    }

    document.getElementById('btn-open-wardrobe')?.addEventListener('click', () => { guide.notifyUserGesture(); renderWardrobeSurface(); });
    document.getElementById('btn-fin-open-wardrobe')?.addEventListener('click', () => { guide.notifyUserGesture(); renderWardrobeSurface(); });
    document.getElementById('btn-fin-continue')?.addEventListener('click', () => {
      guide.notifyUserGesture();
      document.getElementById('fin-celebration').hidden = true;
      document.getElementById('wardrobe-surface-fin').hidden = true;
      document.getElementById('btn-fin-repeat')?.focus();
    });

    // 5. Logo de cabecera
    const headerLogo = document.getElementById('header-logo');
    if (headerLogo) {
      headerLogo.addEventListener('click', (e) => {
        e.preventDefault();
        guide.notifyUserGesture();
        guide.playEffect('clic');
        updateLevelsView();
        navigateTo('portada', { preserveSession: true });
      });
    }

    // Iniciar en la vista inicio
    renderLanguageControls();
    setLevelsVisibility(false);
    const startButton = document.getElementById('btn-start-game');
    if (startButton) startButton.hidden = false;
    setEntryReadiness(true);
    navigateTo('portada');
    if (window.location.hash === '#adultos') openDirectAdultArea();
    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#adultos') openDirectAdultArea();
    });
    renderAllAccessoryLayers();
  }

  function setDynamicNodeStatus(id, message, key = null, params = null) {
    const node = document.getElementById(id);
    if (!node) return;
    if (key) {
      node.dataset.i18nKey = key;
      if (params) node.dataset.i18nParams = JSON.stringify(params);
      else delete node.dataset.i18nParams;
      node.textContent = i18n.t(key, params || {}) ?? message;
    } else {
      delete node.dataset.i18nKey;
      delete node.dataset.i18nParams;
      node.textContent = message;
    }
  }
  function setIdentityStatus(message, key = null, params = null) {
    setDynamicNodeStatus('identity-status', message, key, params);
  }
  function setProfilesStatus(message, key = null, params = null) {
    setDynamicNodeStatus('profiles-status', message, key, params);
  }
  function setSyncStatus(key, fallback, params = null) {
    setDynamicNodeStatus('progress-sync-status', fallback, key, params);
  }
  function updateIdentityUi(change = {}) {
    const surface = document.getElementById('identity-surface');
    const save = document.getElementById('btn-save-progress');
    const logout = document.getElementById('btn-logout');
    const active = authSession.getMarker() === 'sesion-activa';
    if (logout) logout.hidden = !active;
    if (active && surface && save) {
      surface.hidden = false;
      save.hidden = true;
    }
    if (change.status === 'guest' && logout) logout.hidden = true;
  }
  function showRestoredIdentity() {
    const surface = document.getElementById('identity-surface');
    const save = document.getElementById('btn-save-progress');
    if (!surface || !save) return;
    surface.hidden = false;
    save.hidden = true;
    document.getElementById('adult-profiles').hidden = false;
    updateIdentityUi({ status: 'active' });
  }
  function renderProfiles(payload) {
    const panel = document.getElementById('adult-profiles');
    const list = document.getElementById('profiles-list');
    if (!panel || !list) return;
    const profiles = normalizeProfiles(payload);
    panel.hidden = false;
    list.replaceChildren();
    if (!profiles.length) {
      setProfilesStatus('No hay perfiles autorizados todavía. Puedes jugar gratis o consultar a tu familia.', 'adult.profile.none');
      return;
    }
    setProfilesStatus('Elige un solo perfil para continuar.', 'adult.selectprofile');
    profiles.forEach((profile) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-secondary profile-choice';
      button.dataset.profileId = profile.id;
      button.setAttribute('role', 'option');
      button.textContent = profile.identifier;
      button.addEventListener('click', () => {
        try {
          authSession.selectProfile(profile.id);
          list.querySelectorAll('button').forEach((item) => item.setAttribute('aria-selected', String(item === button)));
          setProfilesStatus(`Perfil seleccionado: ${profile.identifier}.`, 'adult.profile.selected', { name: profile.identifier });
          document.getElementById('progress-sync-panel').hidden = false;
        } catch (error) {
          setProfilesStatus(identityErrorMessage(error, { locale: i18n.effectiveLocale() }));
        }
      });
      list.append(button);
    });
  }
  async function loadAdultProfiles() {
    try {
      const payload = await authSession.listProfiles();
      renderProfiles(payload);
    } catch (error) {
      setProfilesStatus(identityErrorMessage(error, { locale: i18n.effectiveLocale() }));
      if ([401, 403].includes(Number(error?.status))) authSession.clearMemory();
    }
  }
  function openDirectAdultArea() {
    navigateTo('inicio', { preserveSession: true });
    document.getElementById('child-home-surface').hidden = true;
    document.getElementById('btn-save-progress')?.click();
  }

  function initIdentitySurface() {
    const surface = document.getElementById('identity-surface');
    const save = document.getElementById('btn-save-progress');
    const adultBack = document.getElementById('btn-adult-back');
    if (!surface || !save) return;
    let previousLevelsVisibility = false;
    let openedDirectly = false;
    const openAdultSurface = () => {
      openedDirectly = document.getElementById('child-home-surface').hidden;
      previousLevelsVisibility = levelsVisible;
      setLevelsVisibility(false);
      surface.hidden = false;
      save.setAttribute('aria-expanded', 'true');
      document.getElementById('btn-google-login')?.focus();
    };
    const closeAdultSurface = () => {
      surface.hidden = true;
      setLevelsVisibility(previousLevelsVisibility);
      save.hidden = false;
      save.setAttribute('aria-expanded', 'false');
      if (openedDirectly) {
        openedDirectly = false;
        document.getElementById('child-home-surface').hidden = false;
        if (window.location.hash === '#adultos') window.history.replaceState(null, '', window.location.pathname + window.location.search);
        navigateTo('mapa');
        document.getElementById('btn-world-apple')?.focus();
        return;
      }
      if (document.contains(save) && !save.hidden && !save.disabled) save.focus();
      else document.getElementById('heading-inicio')?.focus();
    };
    save.addEventListener('click', openAdultSurface);
    adultBack?.addEventListener('click', closeAdultSurface);
    document.getElementById('btn-google-login')?.addEventListener('click', async () => {
    try { const result = await authSession.startGoogle(); if (result.ok) navigateToAuthorization(window, result.authorizationUrl); else setIdentityStatus(identityErrorMessage({ status: 0 }, { locale: i18n.effectiveLocale() })); } catch (error) { setIdentityStatus(identityErrorMessage(error, { locale: i18n.effectiveLocale() })); }
    });
    document.getElementById('btn-logout')?.addEventListener('click', async () => {
      const result = await authSession.logout();
      updateIdentityUi({ status: 'guest' });
      if (result.confirmed) setIdentityStatus('Sesión cerrada.', 'adult.logout.done');
      else setIdentityStatus('Sesión cerrada en este dispositivo. No se pudo confirmar el cierre remoto.', 'adult.logout.localonly');
      closeAdultSurface();
    });
    document.getElementById('btn-load-profiles')?.addEventListener('click', loadAdultProfiles);
    document.getElementById('btn-enable-progress-sync')?.addEventListener('click', () => {
      progressSync.setEnabled(true);
      setSyncStatus('adult.sync.status.enabled', 'Sincronización elegida. Requiere confirmar cada envío.');
      document.getElementById('btn-import-progress').hidden = false;
    });
    let importInFlight = null;
    document.getElementById('btn-import-progress')?.addEventListener('click', () => {
      const button = document.getElementById('btn-import-progress');
      const activeProfile = authContext.get().profileId;
      if (!progressSync.enabled()) {
        setSyncStatus('adult.sync.status.needconsent', 'Falta confirmar el consentimiento para importar.');
        return;
      }
      if (!activeProfile) {
        setSyncStatus('adult.sync.status.needprofile', 'Elige un único perfil autorizado antes de importar.');
        return;
      }
      if (importInFlight) return;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      setSyncStatus('adult.sync.status.importing', 'Importación en curso…');
      importInFlight = progressSync.importPending({ consent: true })
        .then((result) => {
          if (!result) {
            setSyncStatus('adult.sync.status.noauth', 'No se pudo iniciar la importación: falta autorización adulta.');
            return;
          }
          if (result.ignored) {
            setSyncStatus('adult.sync.status.ignored', 'La importación terminó fuera del perfil activo.');
            return;
          }
          setSyncStatus('adult.sync.status.completed', `Importación completada. Pendientes: ${result.pending.length}. Rechazados: ${result.rejected.length}.`, {
            pending: result.pending.length,
            rejected: result.rejected.length
          });
        })
        .catch((error) => {
          const statusCode = Number(error?.status || 0);
          if (statusCode > 0) {
            setSyncStatus('adult.sync.status.errorstatus', `No se pudo importar (HTTP ${statusCode}). El progreso local se conserva.`, { status: statusCode });
          } else {
            setSyncStatus('adult.sync.status.error', 'No se pudo importar. El progreso local se conserva.');
          }
        })
        .finally(() => {
          importInFlight = null;
          button.disabled = false;
          button.removeAttribute('aria-busy');
        });
    });
    document.getElementById('btn-child-login')?.addEventListener('click', () => { document.getElementById('child-login-form').hidden = false; document.getElementById('child-recovery-form').hidden = true; });
    document.getElementById('btn-child-recovery')?.addEventListener('click', () => { document.getElementById('child-recovery-form').hidden = false; document.getElementById('child-login-form').hidden = true; });
    document.getElementById('child-login-form')?.addEventListener('submit', async (event) => { event.preventDefault(); try { await authSession.childLogin(document.getElementById('child-username').value, document.getElementById('child-password').value); setIdentityStatus('Acceso infantil listo.', 'adult.child.login.ready'); } catch (error) { if ([401, 403].includes(Number(error?.status))) authSession.clearMemory(); setIdentityStatus(identityErrorMessage(error, { locale: i18n.effectiveLocale() })); } });
    document.getElementById('child-recovery-form')?.addEventListener('submit', async (event) => { event.preventDefault(); const token = document.getElementById('recovery-token').value; const password = document.getElementById('recovery-password').value; if (!recoveryPasswordIsValid(password)) { setIdentityStatus('Corrige la contraseña: debe tener entre 8 y 64 caracteres.', 'adult.recovery.invalidpassword'); return; } try { await authApi.recoverChild(token, password); event.target.reset(); setIdentityStatus('Recuperación lista. Ahora puedes iniciar sesión infantil.', 'adult.recovery.ready'); } catch (error) { setIdentityStatus(recoveryErrorMessage(error, { locale: i18n.effectiveLocale() })); } });
    void authSession.callbackFromLocation().then((result) => { if (result?.ok) {
      openDirectAdultArea();
      showRestoredIdentity(); void loadAdultProfiles();
    } }).catch((error) => setIdentityStatus(identityErrorMessage(error, { locale: i18n.effectiveLocale() })));
    void authSession.restore().then((result) => {
      if (result?.restored) {
        showRestoredIdentity();
        void loadAdultProfiles();
      } else if (result?.reason === 'unavailable' || result?.reason === 'rate-limited') {
        setIdentityStatus(identityErrorMessage({ status: result.reason === 'rate-limited' ? 429 : 0 }, { locale: i18n.effectiveLocale() }));
      }
    }).catch((error) => setIdentityStatus(identityErrorMessage(error, { locale: i18n.effectiveLocale() })));
  }

  // Ejecutar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

  // Exponer API para pruebas automatizadas y extensiones si window está disponible
  if (typeof window !== 'undefined') {
    window.__multiploApp = {
      navigateTo,
      getCurrentView: () => currentView,
      toggleSound,
      isSoundEnabled: () => guide.isSoundEnabled(),
      guide,
      VALID_VIEWS,
      GUIDE_SCRIPT,
      GUIDE_STATES,
      MASCOT_ASSETS,
      AUDIO_ASSETS,
      startNewRound,
      getCurrentRound: () => currentRound,
      getAprendeModel: () => (currentRound ? currentRound.aprendeModel : null),
      getQuestionRound: () => (currentRound ? currentRound.questionRound : null),
      getGroupingPractice: () => groupingSnapshot(groupingState),
      getOptionalActivity: () => optionalActivity,
      getOptionalPracticeEvidence: () => optionalStore.read(),
      getTransitionChallenge: () => transitionChallenge,
      getTransitionState: () => transitionCoordinator?.snapshot() || null,
      startTransitionChallenge,
      setGroupingPractice: (next) => { groupingState = next; renderGroupingView(); return groupingSnapshot(groupingState); },
      groupingActions: { changeSelectedGroupItems, selectGrouping, changeGroupCount, toggleGroupingOrientation, resetGrouping },
      setGroupingTarget: (a, b) => { groupingState = setGroupingTarget(groupingState, a, b); renderGroupingView(); return groupingSnapshot(groupingState); },
      getCurrentQuestion: () => (currentRound && currentRound.questionRound ? currentRound.questionRound.questions[currentRound.questionRound.currentIndex] : null),
      renderCurrentQuestion,
      renderFinView,
      renderFinStars,
      updateLevelsView,
      finishWelcome: () => finishWelcome(welcomeToken),
      isLevelsVisible: () => levelsVisible,
      getProgressionState: () => ({ ...progressionState }),
      getLearningHistory: () => learningHistory.getState(),
      getLearningMetrics: (range) => calculateLearningMetrics(learningHistory.getState(), range),
      getSessionRecovery: () => sessionRecovery.current,
      getTabla1Coverage: () => readTabla1Coverage(contextStorage, appleProfile()),
      getAudioPlaybackLog: () => [...audioPlaybackLog],
      startAdventure,
      startAdventureWithPlan,
      advanceAdventure,
      answerAdventure,
      checkAdventureGrouping,
      checkAdventureRepeatedSum,
      addAdventureRepeatedSumTerm,
      moveAdventureSeriesTerm,
      selectAdventureMemoryCard,
      getAdventureAnswerState: () => {
        const session = sessionRecovery.current;
        const activity = session?.plan.activities[session.state.activityIndex];
        return getAdventureAnswerState(activity);
      },
      setHighestUnlockedLevel: (lvl) => {
        progressionState.highestUnlockedLevel = normalizeHighestUnlockedLevel(lvl);
        saveProgressionState(progressionState, contextStorage);
        updateLevelsView();
      },
      resetProgression: () => {
        progressionState = createInitialProgressionState();
        saveProgressionState(progressionState, contextStorage);
        updateLevelsView();
      },
      closeRoundProgression: (round) => closeRoundProgression(progressionState, round, contextStorage),
      LEVELS_CATALOG,
      isLevelUnlocked: (lvl) => isLevelUnlocked(lvl, progressionState.highestUnlockedLevel),
      setForcedRoundOptions: (opts) => {
        forcedRoundOptions = opts;
      },
      clearForcedRoundOptions: () => {
        forcedRoundOptions = null;
      },
      setAprendeFactors: (a, b) => {
        forcedAprendeFactors = { a, b };
        if (currentRound) {
          currentRound.a = a;
          currentRound.b = b;
          currentRound.aprendeModel = createAprendeModel(a, b);
          const container = document.getElementById('aprende-content');
          if (container && currentView === 'aprende') {
            renderAprende(container, currentRound.aprendeModel);
          }
        }
        return forcedAprendeFactors;
      },
      clearForcedAprendeFactors: () => {
        forcedAprendeFactors = null;
      },
      authApi,
      authSession,
      authContext,
      progressApi,
      progressSync,
      rewardStore,
      getRewards: () => rewardStore.read(),
      processRewardEvent: processRewardAndEquip,
      getAccessoryComposition: (state = 'normal') => accessoryStore.composition(state),
      equipAccessory: (id, state = 'normal') => { const result = accessoryStore.equip(id, state); renderAllAccessoryLayers(); return result; },
      unequipAccessory: (id) => { const result = accessoryStore.unequip(id); renderAllAccessoryLayers(); return result; },
      getAccessoryState: () => accessoryStore.read(),
      celebrationStore,
      getCelebration: () => celebrationStore.read(),
      openWardrobe: renderWardrobeSurface,
      deriveCycleRewardEvidence
    };
  }
})();
