'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeGrowth(growth) {
  const { Opus } = loadOpus(['js/core.js', 'js/tabs/growth.js'], {
    data: growth === undefined ? {} : { growth }
  });
  return Opus.growth._;
}

test('validateTalkUrl accepts allowlisted HTTPS Grok/X URLs and rejects unsafe or wrong hosts', () => {
  const G = makeGrowth({});

  // Valid allowlisted HTTPS URLs
  assert.equal(G.validateTalkUrl('https://grok.com/chat/cassius-123'), 'https://grok.com/chat/cassius-123');
  assert.equal(G.validateTalkUrl('https://www.grok.com/?bot=cassius'), 'https://www.grok.com/?bot=cassius');
  assert.equal(G.validateTalkUrl('https://x.com/i/grok?conversation=42'), 'https://x.com/i/grok?conversation=42');
  assert.equal(G.validateTalkUrl('https://www.x.com/messages/123'), 'https://www.x.com/messages/123');
  assert.equal(G.validateTalkUrl('https://grok.com:443/chat/1'), 'https://grok.com/chat/1');

  // Missing / malformed / control characters / padding
  for (const bad of [undefined, null, '', '   ', 42, {}, ' https://grok.com/c', 'https://grok.com/c ', 'https://grok.com/a\nb', 'https://grok.com\\@evil.com', 'not-a-url']) {
    assert.equal(G.validateTalkUrl(bad), null, 'should reject ' + String(bad));
  }

  // Non-HTTPS schemes
  for (const bad of ['javascript:alert(1)', 'http://grok.com/chat/1', 'http://x.com/i/grok', 'data:text/html,<script>x</script>', 'vbscript:msgbox(1)', 'ftp://grok.com/x']) {
    assert.equal(G.validateTalkUrl(bad), null, 'should reject scheme ' + bad);
  }

  // Wrong host, claude.ai, subdomain spoofing, userinfo, non-443 port
  for (const bad of [
    'https://claude.ai/messages',
    'https://claude.ai/chat/abc',
    'https://evil.com/grok.com',
    'https://grok.com.evil.com/chat',
    'https://sub.grok.com/chat',
    'https://grok.com@evil.com/chat',
    'https://user:pass@grok.com/chat',
    'https://grok.com:8443/chat'
  ]) {
    assert.equal(G.validateTalkUrl(bad), null, 'should reject host/authority ' + bad);
  }
});

test('talkUrl, talkLink, and talkCard hide cleanly when unconfigured or pointing to claude.ai', () => {
  for (const growth of [null, {}, { talk: {} }, { talk: { url: 'https://claude.ai/messages' } }, { talk: { url: 'javascript:alert(1)' } }]) {
    const G = makeGrowth(growth);
    let numCalls = 0;
    const num = () => { numCalls++; return 'III'; };
    assert.equal(G.talkUrl(), null);
    assert.equal(G.talkLink('btn', 'Talk'), null);
    assert.equal(G.talkCard(growth, num), null);
    assert.equal(numCalls, 0, 'num() must not increment when Talk card is hidden');
  }
});

test('talkUrl, talkLink, and talkCard render with verified Grok HTTPS URL and increment section numeral', () => {
  const url = 'https://grok.com/chat/cassius-2027';
  const G = makeGrowth({ talk: { url } });
  let numCalls = 0;
  const num = () => { numCalls++; return 'III'; };
  assert.equal(G.talkUrl(), url);
  const link = G.talkLink('btn quiet', 'Talk it through');
  assert.ok(link);
  assert.equal(link.href, url);
  assert.equal(link.className, 'btn quiet');
  assert.equal(link.textContent, 'Talk it through');
  const card = G.talkCard({ talk: { url } }, num);
  assert.ok(card);
  assert.equal(numCalls, 1);
});
