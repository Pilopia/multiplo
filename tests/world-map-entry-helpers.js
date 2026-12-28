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

export async function openAdultsFromMap(page) {
  await openWorldMap(page);
  await page.click('#btn-map-adults');
  await page.waitForSelector('#identity-surface:not([hidden])', { visible: true });
}
