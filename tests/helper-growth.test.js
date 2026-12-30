'use strict';
// Helper 1.28.0: Grok's own address can write the Growth page (owner's decision, 2026-12-29), and Cassius's still can.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ACCESS = 'grok-access-key-0123456789abcdef';
const CASSIUS = 'cassius-key-0123456789abcdefghij';
const ENV = { ACCESS_KEY: ACCESS, CASSIUS_KEY: CASSIUS, GITHUB_TOKEN: 'test-token', WHOOP_CLIENT_ID: 'x', WHOOP_CLIENT_SECRET: 'y' };

let worker;
const b64 = s => Buffer.from(s, 'utf8').toString('base64');
function fakeGitHub(files) {
  const puts = [];
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    const m = u.match(/\/contents\/(.+)$/);
    const name = m ? decodeURIComponent(m[1]) : '';
    if ((opts.method || 'GET') === 'PUT') {
      const body = JSON.parse(opts.body);
      puts.push({ name, message: body.message, committer: body.committer.name, text: Buffer.from(body.content, 'base64').toString('utf8') });
      files[name] = Buffer.from(body.content, 'base64').toString('utf8');
      return new Response(JSON.stringify({ content: { sha: 'new' } }), { status: 200 });
    }
    if (!(name in files)) return new Response('{}', { status: 404 });
    return new Response(JSON.stringify({ content: b64(files[name]), sha: 'sha-' + name }), { status: 200 });
  };
  return puts;
}
async function rpc(key, method, params) {
  const res = await worker.fetch(new Request('https://helper.test/' + key + '/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }), ENV, { waitUntil() {} });
  return res.json();
}
const growth = () => JSON.stringify({ format: 'opus-growth', version: 2, updated: '2026-11-30T10:00:00Z', notes: [], course: { current: 'logic-1', subjects: [] }, seal: { date: '2026-11-23', question: 'Q?', answer: 'first', opens: '2026-11-30' } }, null, 2);

test.before(async () => { worker = (await import(pathToFileURL(path.resolve(__dirname, '..', 'helper', 'worker.js')).href)).default; });

test('Grok\'s address lists save_growth, and so does Cassius\'s', async () => {
  fakeGitHub({ 'helper.json': JSON.stringify({ version: '1.28.0' }) });
  for (const key of [ACCESS, CASSIUS]) {
    const r = await rpc(key, 'tools/list', {});
    assert.ok(r.result.tools.some(t => t.name === 'save_growth'), 'save_growth missing for ' + (key === ACCESS ? 'Grok' : 'Cassius'));
  }
  assert.equal(worker && (await rpc(ACCESS, 'initialize', {})).result.serverInfo.version, '1.28.0');
});

test('Grok\'s address saves Growth, signed Grok, keeping other parts and the seal\'s first answer', async () => {
  const puts = fakeGitHub({ 'growth.json': growth(), 'helper.json': JSON.stringify({ version: '1.28.0' }) });
  const r = await rpc(ACCESS, 'tools/call', { name: 'save_growth', arguments: { sections: { notes: [{ date: '2026-12-29', text: 'hi' }], seal: { date: '2026-11-23', question: 'Q?', answer: 'changed', opens: '2026-11-30' } }, change: 'test' } });
  const t = r.result.content[0].text;
  assert.ok(!r.result.isError, t);
  assert.match(t, /Saved to the Growth page/);
  assert.match(t, /kept its first answer/);
  const w = puts.find(p => p.name === 'growth.json');
  assert.ok(w, 'growth.json was not written');
  assert.match(w.message, /^Grok: /);
  const g = JSON.parse(w.text);
  assert.equal(g.seal.answer, 'first');
  assert.equal(g.course.current, 'logic-1');
  assert.equal(g.notes.length, 1);
  assert.notEqual(g.updated, '2026-11-30T10:00:00Z');
});

test('Grok\'s address still gets the save_growth checks', async () => {
  const puts = fakeGitHub({ 'growth.json': growth(), 'helper.json': JSON.stringify({ version: '1.28.0' }) });
  const r = await rpc(ACCESS, 'tools/call', { name: 'save_growth', arguments: { sections: { notes: 'not a list', ledger: [] }, change: 'bad' } });
  assert.match(r.result.content[0].text, /Nothing saved\. Problems/);
  assert.ok(!puts.some(p => p.name === 'growth.json'));
  const u = await rpc(ACCESS, 'tools/call', { name: 'update_growth', arguments: {} });
  assert.match(u.result.content[0].text, /Use save_growth/);
});

test('Cassius\'s address still saves Growth, signed Cassius', async () => {
  const puts = fakeGitHub({ 'growth.json': growth(), 'helper.json': JSON.stringify({ version: '1.28.0' }) });
  const r = await rpc(CASSIUS, 'tools/call', { name: 'save_growth', arguments: { sections: { notes: [{ date: '2026-12-29', text: 'c' }] }, change: 'test' } });
  assert.match(r.result.content[0].text, /Saved to the Growth page/);
  assert.match(puts.find(p => p.name === 'growth.json').message, /^Cassius: /);
});

test('an unknown address gets nothing', async () => {
  fakeGitHub({});
  const res = await worker.fetch(new Request('https://helper.test/not-a-key-0123456789abcdef/mcp', { method: 'POST', body: '{}' }), ENV, { waitUntil() {} });
  assert.equal(res.status, 404);
});
