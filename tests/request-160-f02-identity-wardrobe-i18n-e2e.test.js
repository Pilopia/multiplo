import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
const screenshotDir = fs.mkdtempSync(path.join(os.tmpdir(), `req160-f02-e2e-${process.pid}-`));

function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end();
      return;
    }
    const ext = path.extname(file);
    response.writeHead(200, {
      'content-type': ext === '.js' ? 'application/javascript' : ext === '.css' ? 'text/css' : ext === '.svg' ? 'image/svg+xml' : 'text/html'
    });
    fs.createReadStream(file).pipe(response);
  });
}

const LOCALE_EXPECTATIONS = {
  'es-419': {
    htmlLang: 'es',
    guestBtn: 'Jugar gratis',
    adultsEntry: 'Opciones para adultos',
    adultHeading: 'Área para adultos',
    adultBack: 'Volver a Inicio',
    googleLogin: 'Continuar con Google (adulto)',
    childLogin: 'Iniciar sesión infantil',
    childRecovery: 'Recuperar acceso infantil',
    familiesLink: 'Más información para familias',
    recoveryInvalid: /Corrige la contraseña/,
    levelsHeading: 'Elige tu nivel',
    level1Title: 'Tabla del 1',
    level1Badge: 'Disponible',
    level2Badge: /Bloqueado/,
    wardrobeTitle: 'Vestuario de Múltiplo',
    glassesLabel: 'Gafas',
    equipLabel: 'Equipar',
    removeLabel: 'Quitar',
    footerPrivacy: 'Privacidad'
  },
  'pt-BR': {
    htmlLang: 'pt-BR',
    guestBtn: 'Jogar grátis',
    adultsEntry: 'Opções para adultos',
    adultHeading: 'Área para adultos',
    adultBack: 'Voltar ao Início',
    googleLogin: 'Continuar com o Google (adulto)',
    childLogin: 'Entrar com acesso infantil',
    childRecovery: 'Recuperar acesso infantil',
    familiesLink: 'Mais informações para famílias',
    recoveryInvalid: /Corrija a senha/,
    levelsHeading: 'Escolha seu nível',
    level1Title: 'Tabuada do 1',
    level1Badge: 'Disponível',
    level2Badge: /Bloqueado/,
    wardrobeTitle: 'Guarda-roupa do Múltiplo',
    glassesLabel: 'Óculos',
    equipLabel: 'Vestir',
    removeLabel: 'Tirar',
    footerPrivacy: 'Privacidade'
  },
  'en-US': {
    htmlLang: 'en-US',
    guestBtn: 'Play for free',
    adultsEntry: 'Options for grown-ups',
    adultHeading: 'Grown-up area',
    adultBack: 'Back to Home',
    googleLogin: 'Continue with Google (grown-up)',
    childLogin: 'Child sign in',
    childRecovery: 'Recover child access',
    familiesLink: 'More information for families',
    recoveryInvalid: /Fix the password/,
    levelsHeading: 'Choose your level',
    level1Title: '1 times table',
    level1Badge: 'Available',
    level2Badge: /Locked/,
    wardrobeTitle: "Múltiplo's wardrobe",
    glassesLabel: 'Glasses',
    equipLabel: 'Equip',
    removeLabel: 'Remove',
    footerPrivacy: 'Privacy'
  }
};

test('Request #160 F02 E2E: Inicio, área adulta y vestuario sin Fola en es-419, pt-BR y en-US', async (t) => {
  const local = stagingUrl ? null : server();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback'));
  });
  t.after(async () => {
    await browser.close();
    if (local) await new Promise((resolve) => local.close(resolve));
  });

  for (const [locale, expected] of Object.entries(LOCALE_EXPECTATIONS)) {
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#language-selector-header select');
    await page.select('#language-selector-header select', locale);

    // Desbloquea accesorio existente en el inventario sin reset ni migración
    await page.evaluate(() => {
      window.__multiploApp.processRewardEvent({
        id: 'req160-e2e-cycle',
        type: 'cycle.completed',
        confirmed: true,
        cycleId: 'req160-e2e-cycle'
      });
    });

    const homeCheck = await page.evaluate(() => {
      const ariaAndAlt = [...document.querySelectorAll('[aria-label], img[alt]')]
        .map((el) => `${el.getAttribute('aria-label') || ''} ${el.getAttribute('alt') || ''}`)
        .join(' ');
      return {
        lang: document.documentElement.lang,
        guestBtn: document.getElementById('btn-start-game')?.textContent?.trim(),
        adultsEntry: document.getElementById('btn-save-progress')?.textContent?.trim(),
        footerPrivacy: document.querySelector('.footer-nav a[href*="privacidad"]')?.textContent?.trim(),
        visibleText: document.body.innerText,
        ariaAndAlt
      };
    });

    assert.equal(homeCheck.lang, expected.htmlLang);
    assert.equal(homeCheck.guestBtn, expected.guestBtn);
    assert.equal(homeCheck.adultsEntry, expected.adultsEntry);
    assert.equal(homeCheck.footerPrivacy, expected.footerPrivacy);
    assert.doesNotMatch(homeCheck.visibleText, /\bFola\b/i, `Fola visible en Inicio (${locale})`);
    assert.doesNotMatch(homeCheck.ariaAndAlt, /\bFola\b/i, `Fola en ARIA/alt de Inicio (${locale})`);

    // Área adulta
    await page.click('#btn-save-progress');
    await page.waitForSelector('#identity-surface:not([hidden])');
    await page.click('#btn-child-recovery');
    await page.type('#recovery-token', 'tok-demo');
    await page.type('#recovery-password', '123');
    await page.click('#child-recovery-form button[type="submit"]');

    const adultCheck = await page.evaluate(() => ({
      heading: document.getElementById('identity-heading')?.textContent?.trim(),
      back: document.getElementById('btn-adult-back')?.textContent?.trim(),
      google: document.getElementById('btn-google-login')?.textContent?.trim(),
      childLogin: document.getElementById('btn-child-login')?.textContent?.trim(),
      childRecovery: document.getElementById('btn-child-recovery')?.textContent?.trim(),
      familiesText: document.getElementById('families-link')?.textContent?.trim(),
      familiesHref: document.getElementById('families-link')?.getAttribute('href'),
      status: document.getElementById('identity-status')?.textContent?.trim(),
      surfaceText: document.getElementById('identity-surface')?.innerText || ''
    }));
    assert.equal(adultCheck.heading, expected.adultHeading);
    assert.equal(adultCheck.back, expected.adultBack);
    assert.equal(adultCheck.google, expected.googleLogin);
    assert.equal(adultCheck.childLogin, expected.childLogin);
    assert.equal(adultCheck.childRecovery, expected.childRecovery);
    assert.equal(adultCheck.familiesText, expected.familiesLink);
    assert.equal(adultCheck.familiesHref, 'https://pilopia.com/familias/');
    assert.match(adultCheck.status, expected.recoveryInvalid);
    assert.doesNotMatch(adultCheck.surfaceText, /\bFola\b/i);

    await page.screenshot({ path: path.join(screenshotDir, `adult-${locale}.png`), fullPage: true });
    await page.click('#btn-adult-back');
    await page.waitForSelector('#identity-surface[hidden]');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'btn-save-progress');

    // Niveles y vestuario
    await page.waitForSelector('#btn-start-game:not([disabled])');
    await page.click('#btn-start-game');
    await page.waitForSelector('#btn-welcome-continue:not([hidden])');
    await page.click('#btn-welcome-continue');
    const levelsCheck = await page.evaluate(() => ({
      heading: document.getElementById('heading-levels')?.textContent?.trim(),
      wardrobeBtn: document.getElementById('btn-open-wardrobe')?.textContent?.trim(),
      level1Title: document.querySelector('#btn-level-1 .level-title')?.textContent?.trim(),
      level1Badge: document.querySelector('#btn-level-1 .level-badge')?.textContent?.trim(),
      level2Badge: document.querySelector('#btn-level-2 .level-badge')?.textContent?.trim(),
      levelsText: document.getElementById('levels-section')?.innerText || ''
    }));
    assert.equal(levelsCheck.heading, expected.levelsHeading);
    assert.equal(levelsCheck.wardrobeBtn, expected.wardrobeTitle);
    assert.equal(levelsCheck.level1Title, expected.level1Title);
    assert.equal(levelsCheck.level1Badge, expected.level1Badge);
    assert.match(levelsCheck.level2Badge, expected.level2Badge);
    assert.doesNotMatch(levelsCheck.levelsText, /\bFola\b/i);

    await page.evaluate(() => window.__multiploApp.navigateTo('inicio'));
    await page.evaluate(() => document.getElementById('btn-open-wardrobe')?.click());
    await page.waitForSelector('#wardrobe-surface:not([hidden])');
    const beforeEquip = await page.evaluate(() => ({
      heading: document.querySelector('#wardrobe-surface h3')?.textContent?.trim(),
      glassesBtn: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.textContent?.trim(),
      pressed: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.getAttribute('aria-pressed'),
      wardrobeText: document.getElementById('wardrobe-surface')?.innerText || ''
    }));
    assert.equal(beforeEquip.heading, expected.wardrobeTitle);
    assert.ok(beforeEquip.glassesBtn.includes(expected.removeLabel));
    assert.ok(beforeEquip.glassesBtn.includes(expected.glassesLabel));
    assert.equal(beforeEquip.pressed, 'true');
    assert.doesNotMatch(beforeEquip.wardrobeText, /\bFola\b/i);

    // Quitar y volver a equipar sin reset ni migración
    await page.evaluate(() => document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.click());
    const afterUnequip = await page.evaluate(() => ({
      glassesBtn: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.textContent?.trim(),
      pressed: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.getAttribute('aria-pressed')
    }));
    assert.ok(afterUnequip.glassesBtn.includes(expected.equipLabel));
    assert.ok(afterUnequip.glassesBtn.includes(expected.glassesLabel));
    assert.equal(afterUnequip.pressed, 'false');

    await page.evaluate(() => document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.click());
    const afterEquip = await page.evaluate(() => ({
      glassesBtn: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.textContent?.trim(),
      pressed: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.getAttribute('aria-pressed')
    }));
    assert.ok(afterEquip.glassesBtn.includes(expected.removeLabel));
    assert.equal(afterEquip.pressed, 'true');

    // Cambio de idioma en caliente con el vestuario abierto conservando accesorio equipado
    const nextLocale = locale === 'es-419' ? 'en-US' : locale === 'pt-BR' ? 'es-419' : 'pt-BR';
    await page.select('#language-selector-header select', nextLocale);
    const hotSwitch = await page.evaluate(() => ({
      heading: document.querySelector('#wardrobe-surface h3')?.textContent?.trim(),
      glassesBtn: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.textContent?.trim(),
      pressed: document.querySelector('#wardrobe-surface [data-accessory-id="accessory.glasses"]')?.getAttribute('aria-pressed')
    }));
    assert.equal(hotSwitch.heading, LOCALE_EXPECTATIONS[nextLocale].wardrobeTitle);
    assert.ok(hotSwitch.glassesBtn.includes(LOCALE_EXPECTATIONS[nextLocale].removeLabel));
    assert.ok(hotSwitch.glassesBtn.includes(LOCALE_EXPECTATIONS[nextLocale].glassesLabel));
    assert.equal(hotSwitch.pressed, 'true');

    await page.screenshot({ path: path.join(screenshotDir, `wardrobe-${locale}.png`), fullPage: true });
    await page.evaluate(() => document.querySelector('#wardrobe-surface .btn-link')?.click());
    await page.waitForSelector('#wardrobe-surface[hidden]');
  }

  if (!stagingUrl) assert.deepEqual(external, []);
});
