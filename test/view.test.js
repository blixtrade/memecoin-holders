import test from 'node:test';
import assert from 'node:assert/strict';
import { view } from '../index.js';

test('a mint without a symbol or totals uses plain dashes', () => {
  const lines = view({ mint: 'ABC', holders: [] }).split('\n');
  assert.equal(lines[0], 'ABC');
  assert.equal(lines[1], 'Holders: -   top 10: -   top 20: -   dev: -');
});

test('invalid counts and missing shares do not leak into the report', () => {
  const text = view({
    mint: 'ABC', holders_total: NaN, top10_pct: null, top20_pct: 'unknown', dev_pct: Infinity,
    holders: [{ rank: 1, wallet: 'Alice', pct: null }],
  });
  assert.doesNotMatch(text, /undefined|NaN|Infinity|∞|-%/);
  assert.match(text, /Alice +-$/);
});

test('preserves zero shares, numeric strings and the symbol', () => {
  const text = view({
    symbol: 'COIN', mint: 'ABC', holders_total: 0, top10_pct: '2.5', top20_pct: 3, dev_pct: 0,
    holders: [{ rank: 1, wallet: 'Alice', pct: 0 }],
  });
  assert.match(text, /^\$COIN  ABC\nHolders: 0   top 10: 2.5%   top 20: 3%   dev: 0%/);
  assert.match(text, /Alice +0%$/);
});


test('view shows an empty state with no holders', () => { const out = view({ mint: 'M', holders: [] }); assert.ok(out.includes('No holder data available.')); });
