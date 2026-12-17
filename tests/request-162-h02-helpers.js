export const REQUIRED_VIEWPORTS = Object.freeze([
  Object.freeze({ name: 'mobile', width: 360, height: 800, isMobile: true, hasTouch: true }),
  Object.freeze({ name: 'tablet', width: 768, height: 1024, isMobile: false, hasTouch: false }),
  Object.freeze({ name: 'desktop', width: 1280, height: 800, isMobile: false, hasTouch: false })
]);

export const DETERMINISTIC_CHALLENGE_SEED = '00000000-0000-4000-8000-000000000001';
export const STAGING_API_ORIGIN = 'http://192.168.0.194:8104';

const FONT_ORIGINS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//i;
const PRODUCTION_API_PATTERN = /^https:\/\/api\.pilopia\.com(\/|$)/i;
const GITHUB_PAGES_PATTERN = /^https:\/\/([^/]+\.github\.io|pilopia\.com\/multiplo)(\/|$)/i;
const LOCALHOST_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(\/|$)/i;
const STAGING_LAN_PATTERN = /^https?:\/\/192\.168\.0\.194(?::\d+)?(\/|$)/i;

function normalizeOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return '';
  }
}

export function classifyNetworkRequest(url, { mode = 'local', baseUrl = '', stagingApiUrl = STAGING_API_ORIGIN } = {}) {
  const raw = String(url || '');
  if (raw.startsWith('data:') || raw.startsWith('blob:')) {
    return { allowed: true, abort: false, forbidden: false, reason: 'inline-resource' };
  }
  if (FONT_ORIGINS.test(raw)) {
    return { allowed: false, abort: true, forbidden: false, reason: 'external-font-aborted' };
  }
  if (PRODUCTION_API_PATTERN.test(raw)) {
    return { allowed: false, abort: true, forbidden: true, reason: 'forbidden-production-api' };
  }
  if (GITHUB_PAGES_PATTERN.test(raw)) {
    return { allowed: false, abort: true, forbidden: true, reason: 'forbidden-github-pages' };
  }

  const reqOrigin = normalizeOrigin(raw);
  const baseOrigin = normalizeOrigin(baseUrl);

  if (mode === 'staging') {
    if (LOCALHOST_PATTERN.test(raw)) {
      return { allowed: false, abort: true, forbidden: true, reason: 'forbidden-localhost-in-staging' };
    }
    const apiOrigin = normalizeOrigin(stagingApiUrl);
    if (reqOrigin && (reqOrigin === baseOrigin || (apiOrigin && reqOrigin === apiOrigin))) {
      return { allowed: true, abort: false, forbidden: false, reason: 'staging-allowed' };
    }
    return { allowed: false, abort: true, forbidden: true, reason: 'forbidden-external-in-staging' };
  }

  if (STAGING_LAN_PATTERN.test(raw)) {
    return { allowed: false, abort: true, forbidden: true, reason: 'forbidden-staging-lan-in-local' };
  }
  if (reqOrigin && baseOrigin && reqOrigin === baseOrigin) {
    return { allowed: true, abort: false, forbidden: false, reason: 'local-origin' };
  }
  return { allowed: false, abort: true, forbidden: true, reason: 'forbidden-external-in-local' };
}

export function evaluateViewportOverflow({ scrollWidth, clientWidth, innerWidth, viewportName = 'unknown', controls = [] } = {}) {
  const maxWidth = Math.min(Number(clientWidth || 0), Number(innerWidth || clientWidth || 0));
  if (!Number.isFinite(scrollWidth) || !Number.isFinite(maxWidth) || maxWidth <= 0) {
    return { ok: false, diagnostic: `NO APTO: medidas de viewport inválidas en ${viewportName}` };
  }
  if (scrollWidth > maxWidth) {
    return {
      ok: false,
      diagnostic: `NO APTO: desbordamiento horizontal en ${viewportName} (scrollWidth=${scrollWidth} > width=${maxWidth})`
    };
  }
  for (const control of controls) {
    if (!control.visible) {
      return {
        ok: false,
        diagnostic: `NO APTO: control esencial oculto (${control.label || control.selector || 'sin-id'}) en ${viewportName}`
      };
    }
    if (control.right > maxWidth + 1 || control.left < -1) {
      return {
        ok: false,
        diagnostic: `NO APTO: control esencial recortado (${control.label || control.selector || 'sin-id'}) en ${viewportName}`
      };
    }
  }
  return { ok: true, diagnostic: null };
}

export function computeAccessibleName(control = {}) {
  const candidates = [
    control.ariaLabel,
    control.ariaLabelledByText,
    control.textContent,
    control.title,
    control.alt
  ];
  for (const candidate of candidates) {
    const trimmed = String(candidate || '').replace(/\s+/g, ' ').trim();
    if (trimmed.length > 0) return trimmed;
  }
  return '';
}

export function evaluateAccessibleControl(control = {}) {
  const accessibleName = computeAccessibleName(control);
  if (!accessibleName) {
    return {
      ok: false,
      accessibleName: '',
      diagnostic: `NO APTO: control esencial sin nombre accesible (${control.selector || control.id || control.tagName || 'control'})`
    };
  }
  if (control.isFocused === false || control.hasVisibleFocus === false) {
    return {
      ok: false,
      accessibleName,
      diagnostic: `NO APTO: foco no observable en control esencial (${accessibleName})`
    };
  }
  return { ok: true, accessibleName, diagnostic: null };
}

export function formatNoAptoDiagnostic({ reason, viewport = 'n/a', phase = 'n/a', screenshotPath = '', sha256 = '' } = {}) {
  const parts = [`NO APTO: ${reason}`, `viewport=${viewport}`, `phase=${phase}`];
  if (screenshotPath) parts.push(`screenshot=${screenshotPath}`);
  if (sha256) parts.push(`sha256=${sha256}`);
  return parts.join(' | ');
}

export function validateH02PackageScripts(pkg) {
  const scripts = pkg?.scripts || {};
  const errors = [];
  const requiredScripts = {
    'test:req162:unit': 'tests/request-162-h02.test.js',
    'test:req162:e2e': 'tests/request-162-h02-e2e.test.js',
    'test:req162:e2e:staging': 'tests/request-162-h02-e2e.test.js'
  };

  for (const [name, targetFile] of Object.entries(requiredScripts)) {
    const value = String(scripts[name] || '');
    if (!value) {
      errors.push(`Falta script ${name} en package.json`);
      continue;
    }
    if (!value.includes(targetFile)) {
      errors.push(`Script ${name} debe ejecutar ${targetFile}`);
    }
    if (name.includes(':e2e') && !value.includes('--test-concurrency=1')) {
      errors.push(`Script ${name} debe incluir --test-concurrency=1`);
    }
    if (name.endsWith(':staging') && !value.includes('MULTIPLO_STAGING_URL')) {
      errors.push(`Script ${name} debe requerir MULTIPLO_STAGING_URL`);
    }
    if (name === 'test:req162:e2e' && !value.includes('env -u MULTIPLO_STAGING_URL')) {
      errors.push(`Script ${name} debe limpiar MULTIPLO_STAGING_URL en local`);
    }
  }

  const tokenize = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);
  if (!tokenize(scripts['test:unit']).includes('tests/request-162-h02.test.js')) {
    errors.push('test:unit debe incluir tests/request-162-h02.test.js');
  }
  const e2eTokens = tokenize(scripts['test:e2e']);
  if (!e2eTokens.includes('--test-concurrency=1') || !e2eTokens.includes('tests/request-162-h02-e2e.test.js')) {
    errors.push('test:e2e debe incluir --test-concurrency=1 y tests/request-162-h02-e2e.test.js');
  }
  const stagingTokens = tokenize(scripts['test:e2e:staging']);
  if (!stagingTokens.includes('--test-concurrency=1') || !stagingTokens.includes('tests/request-162-h02-e2e.test.js')) {
    errors.push('test:e2e:staging debe incluir --test-concurrency=1 y tests/request-162-h02-e2e.test.js');
  }

  return { ok: errors.length === 0, errors };
}
