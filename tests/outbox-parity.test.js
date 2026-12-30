'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { loadOpus, plain } = require('./harness');

const ROOT = path.resolve(__dirname, '..');
const ACCESS = 'grok-access-key-0123456789abcdef';
const ENV = { ACCESS_KEY: ACCESS, GITHUB_TOKEN: 'test-token', WHOOP_CLIENT_ID: 'x', WHOOP_CLIENT_SECRET: 'y' };
const b64 = s => Buffer.from(s, 'utf8').toString('base64');

function fakeGitHub(files) {
  const puts = [];
  globalThis.fetch = async (url, opts = {}) => {
    const m = String(url).match(/\/contents\/(.+)$/);
    const name = m ? decodeURIComponent(m[1]) : '';
    if ((opts.method || 'GET') === 'PUT') {
      const body = JSON.parse(opts.body);
      const text = Buffer.from(body.content, 'base64').toString('utf8');
      puts.push({ name, message: body.message, text });
      files[name] = text;
      return new Response(JSON.stringify({ content: { sha: 'new' } }), { status: 200 });
    }
    if (!(name in files)) return new Response('{}', { status: 404 });
    return new Response(JSON.stringify({ content: b64(files[name]), sha: 'sha-' + name }), { status: 200 });
  };
  return puts;
}

async function callOutbox(worker, entries, files) {
  fakeGitHub(files);
  const res = await worker.fetch(new Request('https://helper.test/' + ACCESS + '/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'add_to_outbox', arguments: { entries, change: 'test checks' } } })
  }), ENV, { waitUntil() {} });
  return res.json();
}

test('outbox sections match across GUIDE.md, helper/worker.js, and js/sync.js', () => {
  const guide = fs.readFileSync(path.join(ROOT, 'GUIDE.md'), 'utf8');
  const guideMatch = guide.match(/The outbox has exactly [a-z]+ sections:\s*\*\*(.+?)\*\*\./);
  assert.ok(guideMatch, 'GUIDE.md section 4 outbox list line not found');
  const guideSecs = [...guideMatch[1].matchAll(/`([^`]+)`/g)].map(m => m[1]);

  const workerSrc = fs.readFileSync(path.join(ROOT, 'helper', 'worker.js'), 'utf8');
  const outBlock = workerSrc.match(/const OUT = \[([\s\S]*?)\n\];/);
  assert.ok(outBlock, 'helper/worker.js OUT array not found');
  const workerSecs = [...outBlock[1].matchAll(/^\s*\['([^']+)'/gm)].map(m => m[1]);

  const syncSrc = fs.readFileSync(path.join(ROOT, 'js', 'sync.js'), 'utf8');
  const grokBlock = syncSrc.match(/const GROK = \[([\s\S]*?)\n\s*\];/);
  assert.ok(grokBlock, 'js/sync.js GROK array not found');
  const syncSecs = [...grokBlock[1].matchAll(/^\s*\['([^']+)'/gm)].map(m => m[1]);

  assert.equal(guideSecs.length, 14);
  assert.deepEqual([...guideSecs].sort(), [...workerSecs].sort(), 'GUIDE.md and helper/worker.js OUT sections must match');
  assert.deepEqual([...workerSecs].sort(), [...syncSecs].sort(), 'helper/worker.js and js/sync.js GROK sections must match');
  assert.ok(guideSecs.includes('checks'));
});

test('helper add_to_outbox accepts valid checks idempotently and rejects bad keys', async () => {
  const worker = (await import(pathToFileURL(path.join(ROOT, 'helper', 'worker.js')).href)).default;
  const files = { 'helper.json': JSON.stringify({ version: '1.29.0' }) };

  const r1 = await callOutbox(worker, { checks: [{ id: '2026-12-30:growth-lesson', date: '2026-12-30', item: 'growth-lesson', done: true }] }, files);
  assert.match(r1.result.content[0].text, /1 new/);
  const o1 = JSON.parse(files['grok.json']);
  assert.equal(o1.checks.length, 1);

  // Sending same date:item again replaces in place (idempotent)
  const r2 = await callOutbox(worker, { checks: [{ id: '2026-12-30:growth-lesson', date: '2026-12-30', item: 'growth-lesson', done: true, at: '2026-12-30T12:00:00Z' }] }, files);
  assert.match(r2.result.content[0].text, /0 new, 1 corrected/);
  const o2 = JSON.parse(files['grok.json']);
  assert.equal(o2.checks.length, 1);

  // Mismatched id or invalid done must be rejected
  const bad = await callOutbox(worker, { checks: [{ id: 'wrong-id', date: '2026-12-30', item: 'growth-lesson' }, { id: '2026-12-30:read', date: '2026-12-30', item: 'read', done: 'yes' }] }, files);
  assert.match(bad.result.content[0].text, /Nothing saved/);
  assert.match(bad.result.content[0].text, /id must be exactly date:item/);
  assert.match(bad.result.content[0].text, /done must be true or false/);
});

test('applyGrok checks is idempotent, never overwrites Donald checks/unchecks, and allows retracting bot checks', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/sync.js']);
  const S = Opus.sync._;
  const Plan = Opus.plan;

  const d = {
    plan: { money: { debts: [] }, routine: [] },
    money: { weeks: [], balances: [], cash: [], cleared: [], landed: [] },
    checks: { '2026-12-30': ['stretch'] }, // Donald checked 'stretch' in app
    deleted: { checks: { '2026-12-30:walk': '2026-12-30T10:00:00.000Z' } } // Donald unchecked 'walk' in app
  };

  // Bot marks 'growth-lesson' done, repeats it, tries to uncheck Donald's 'stretch', and tries to re-check unchecked 'walk'
  const outbox = {
    checks: [
      { id: '2026-12-30:growth-lesson', date: '2026-12-30', item: 'growth-lesson', done: true, at: '2026-12-30T09:00:00.000Z' },
      { id: '2026-12-30:growth-lesson', date: '2026-12-30', item: 'growth-lesson', done: true, at: '2026-12-30T09:05:00.000Z' },
      { id: '2026-12-30:stretch', date: '2026-12-30', item: 'stretch', done: false, at: '2026-12-30T11:00:00.000Z' },
      { id: '2026-12-30:walk', date: '2026-12-30', item: 'walk', done: true, at: '2026-12-30T09:00:00.000Z' }
    ]
  };
  const r1 = S.applyGrok(d, outbox);
  assert.equal(r1.added, 1);
  assert.equal(r1.kept.length, 1);
  assert.deepEqual(plain(d.checks['2026-12-30']), ['stretch', 'growth-lesson']);
  assert.deepEqual(plain(d.grokChecks['2026-12-30']), ['growth-lesson']);

  // Applying same outbox again is strictly idempotent
  const r2 = S.applyGrok(d, { checks: [outbox.checks[0]] });
  assert.equal(r2.added, 0);
  assert.equal(r2.changed, 0);
  assert.deepEqual(plain(d.checks['2026-12-30']), ['stretch', 'growth-lesson']);

  // Bot can retract its own check via delete: true, leaving Donald's 'stretch' untouched
  const r3 = S.applyGrok(d, {
    checks: [
      { id: '2026-12-30:growth-lesson', date: '2026-12-30', item: 'growth-lesson', delete: true },
      { id: '2026-12-30:stretch', date: '2026-12-30', item: 'stretch', delete: true }
    ]
  });
  assert.equal(r3.removed, 1);
  assert.deepEqual(plain(d.checks['2026-12-30']), ['stretch']);

  // Unchecking via Plan.setChecked writes a tombstone and clears bot ownership
  Opus.store.data = d;
  Plan.setChecked(Opus.util.parseKey('2026-12-30'), 'stretch', false);
  assert.equal((d.checks['2026-12-30'] || []).includes('stretch'), false);
  assert.ok(d.deleted.checks['2026-12-30:stretch']);
});
