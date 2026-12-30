'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function createStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); },
    clear: () => map.clear()
  };
}

function loadOpus(files, seed) {
  const storage = createStorage();
  const noop = () => {};
  const makeEl = () => ({
    style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    getAttribute: () => null,
    appendChild: noop,
    prepend: noop,
    insertBefore: noop,
    remove: noop,
    addEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    textContent: '',
    innerHTML: ''
  });
  const doc = {
    body: makeEl(),
    head: makeEl(),
    hidden: false,
    visibilityState: 'visible',
    createElement: () => makeEl(),
    addEventListener: noop,
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => []
  };
  const win = {
    localStorage: storage,
    document: doc,
    location: { hash: '', hostname: 'localhost', protocol: 'http:' },
    navigator: { vibrate: noop },
    addEventListener: noop,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    requestAnimationFrame: fn => setTimeout(fn, 0),
    console
  };
  win.window = win;
  win.globalThis = win;

  const ctx = vm.createContext(Object.assign({}, win, {
    btoa: s => Buffer.from(s, 'binary').toString('base64'),
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    TextEncoder,
    TextDecoder,
    URL,
    fetch: () => Promise.reject(new Error('network disabled in tests'))
  }));

  // Stub minimal ui / tab registry so tab modules load cleanly without DOM
  vm.runInContext(`
    window.OPUS_EXAMPLE_PLAN = { name: 'Test plan' };
    window.Opus = window.Opus || {};
    window.Opus.ui = {
      h: () => ({ style: {}, classList: { add(){}, remove(){}, toggle(){} }, querySelector: () => null, querySelectorAll: () => [], appendChild(){}, addEventListener(){} }),
      icon: () => '', I: {}, CK: '',
      toast(){}, sheet(){}, ask: async () => false, buzz(){}, placeDocks(){}, tabHeader(){}, savedLine(){}
    };
    window.Opus._tabs = {};
    window.Opus.tab = t => { window.Opus._tabs[t.id] = t; };
    window.Opus.onBoot = () => {};
    window.Opus.renderBar = () => {};
    window.Opus.refresh = () => {};
  `, ctx);

  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    const code = fs.readFileSync(abs, 'utf8');
    vm.runInContext(code, ctx, { filename: abs });
  }

  const Opus = ctx.window.Opus;
  if (Opus.store && Opus.store.load && Opus.store.data == null) Opus.store.load();
  if (seed && seed.plan) Opus.store.data.plan = JSON.parse(JSON.stringify(seed.plan));
  if (seed && seed.data) Object.assign(Opus.store.data, JSON.parse(JSON.stringify(seed.data)));
  return { Opus, ctx, storage };
}

const plain = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

module.exports = { loadOpus, plain };
