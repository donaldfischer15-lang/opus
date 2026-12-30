'use strict';
// 1.55.0 Growth navigation: remembered fold state and the saved scroll position (pure helpers)
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness.js');

function G() {
  const { Opus } = loadOpus(['js/core.js', 'js/tabs/growth.js'], { data: {} });
  return Opus.growth._;
}

test('foldIsOpen: every Growth fold starts closed', () => {
  const g = G();
  for (const k of ['library', 'ledger', 'scroll', 'course']) {
    assert.equal(g.foldIsOpen(k, undefined), false);
    assert.equal(g.foldIsOpen(k, {}), false);
  }
});

test('foldIsOpen: a fold he opened stays open, and only for that fold', () => {
  const g = G();
  const saved = { library: true, ledger: false };
  assert.equal(g.foldIsOpen('library', saved), true);
  assert.equal(g.foldIsOpen('ledger', saved), false);
  assert.equal(g.foldIsOpen('scroll', saved), false);
});

test('foldIsOpen: unknown keys and odd saved values are treated as closed', () => {
  const g = G();
  assert.equal(g.foldIsOpen('other', { other: true }), false);
  assert.equal(g.foldIsOpen('library', { library: 'yes' }), false);
  assert.equal(g.foldIsOpen('library', null), false);
  assert.equal(Array.from(g.FOLD_KEYS).join(','), 'library,ledger,scroll,course');
});

test('scrollToKeep: only Growth keeps a positive scroll position', () => {
  const g = G();
  assert.equal(g.scrollToKeep('growth', 1234.6), 1235);
  assert.equal(g.scrollToKeep('growth', 0), 0);
  assert.equal(g.scrollToKeep('growth', -5), 0);
  assert.equal(g.scrollToKeep('growth', undefined), 0);
  assert.equal(g.scrollToKeep('growth', NaN), 0);
  assert.equal(g.scrollToKeep('today', 800), 0);
});
