import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const styles = fs.readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
function contrastRatio(foreground, background) {
  const luminance = (hex) => {
    const rgb = hex.match(/[a-f0-9]{2}/gi).map((component) => parseInt(component, 16) / 255);
    const linear = rgb.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('Múltiplo start CTA meets large-text contrast without changing the global game palette', () => {
  assert.match(styles, /\.btn-start-invitation\.btn-primary\s*\{\s*background-color:\s*#1F7835;/);
  assert.ok(contrastRatio('#ffffff', '#1f7835') >= 3, 'large bold CTA text must reach 3:1');
});
