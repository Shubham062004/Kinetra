const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tokens } = require('../dist/tests/shared/theme/tokens');

function luminance(hex) {
  return hex.slice(1).match(/../g).reduce((sum, pair, i) => {
    const n = parseInt(pair, 16) / 255;
    const channel = n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    return sum + [0.2126, 0.7152, 0.0722][i] * channel;
  }, 0.05);
}
function check(a, b) {
  const ratio = luminance(a) / luminance(b);
  assert.ok(Math.max(ratio, 1 / ratio) >= 4.5, a + ' on ' + b);
}
for (const mode of ['light','dark']) {
  test(mode + ' text pairs meet 4.5:1', () => {
    const t = tokens[mode];
    for (const surface of [t.background,t.surface,t.raised]) {
      for (const text of [t.text,t.muted,t.danger,t.warning]) check(text,surface);
      if (surface !== t.raised) check(t.accent,surface);
    }
    check(tokens.ink,tokens.volt);
  });
}
