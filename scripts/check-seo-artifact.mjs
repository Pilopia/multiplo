import assert from 'node:assert/strict';
import fs from 'node:fs';

const file = 'dist/pages/index.html';
const html = fs.readFileSync(file, 'utf8');
const one = (pattern, label) => {
  const matches = [...html.matchAll(pattern)];
  assert.equal(matches.length, 1, `${file}: expected one ${label}`);
  return matches[0][1];
};
assert.match(html, /<html\b[^>]*lang="es"/);
assert.match(one(/<title>(.*?)<\/title>/gis, 'title'), /Múltiplo/);
assert.ok(one(/<meta name="description" content="([^"]+)"/g, 'description').length > 50);
assert.equal(one(/<meta name="robots" content="([^"]+)"/g, 'robots'), 'index,follow');
assert.equal(one(/<link rel="canonical" href="([^"]+)"/g, 'canonical'), 'https://pilopia.com/multiplo/');
for (const marker of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
  const count = [...html.matchAll(new RegExp(`(?:property|name)="${marker}"`, 'g'))].length;
  assert.equal(count, 1, `${marker} must be unique`);
}
const json = one(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, 'JSON-LD');
assert.equal(JSON.parse(json)['@type'], 'VideoGame');
assert.match(html, /<h1\b[^>]*>[^<]*Múltiplo|<h1\b[^>]*>[\s\S]*?Múltiplo/);
assert.match(html, /<noscript>[\s\S]*?multiplicación[\s\S]*?pilopia\.com\/juegos\/multiplo\//i);
console.log('SEO artifact valid:', file);
