// Enter through the real public controls, never through the in-page test API.
export async function openWorldMap(page) {
  if (await page.$('#view-mapa.view-active')) return;
  await page.waitForSelector('#view-portada.view-active #btn-cover-play:not([disabled])', { visible: true });
  await page.click('#btn-cover-play');
  await page.waitForSelector('#view-mapa.view-active #btn-world-apple', { visible: true });
}

export async function enterAppleWorld(page) {
  await openWorldMap(page);
  await page.click('#btn-world-apple');
  await page.waitForSelector('#view-aventura.view-active');
}

export async function openAdultArea(page) {
  if (!(await page.$('#view-inicio.view-active #identity-surface:not([hidden])'))) {
    await page.evaluate(() => { window.location.hash = 'adultos'; });
  }
  await page.waitForSelector('#view-inicio.view-active #identity-surface:not([hidden])', { visible: true });
}

export async function selectGameLanguage(page, locale) {
  const selector = `#language-selector-header .language-flag[data-locale="${locale}"]`;
  await page.waitForSelector(selector);
  // Tests for a live language change can cover scenes that intentionally hide the header.
  const inView = await page.$eval(selector, (node) => node.getClientRects().length > 0);
  if (inView) await page.click(selector);
  else await page.$eval(selector, (node) => node.click());
  await page.waitForFunction((value) => document.documentElement.lang === value, {}, locale === 'es-419' ? 'es' : locale);
}
