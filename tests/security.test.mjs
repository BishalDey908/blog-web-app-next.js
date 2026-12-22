import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeArticleHtml, stripAllHtml, checkRateLimit, hashIp } from '../src/lib/security.js';

test('sanitizeArticleHtml strips script tags, event handlers, and javascript: URIs', () => {
  const dirty = `
    <h2>Test</h2>
    <p onclick="alert(1)">Hello <a href="javascript:alert(document.cookie)">click</a></p>
    <script>fetch('https://evil.test')</script>
    <img src="x" onerror="alert(2)" alt="safe" />
    <iframe src="https://evil.example/frame"></iframe>
    <iframe src="https://www.youtube-nocookie.com/embed/abc123"></iframe>
  `;
  const clean = sanitizeArticleHtml(dirty);

  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('onerror='), false);
  assert.equal(clean.includes('onclick='), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.equal(clean.includes('evil.example'), false);
  assert.equal(clean.includes('youtube-nocookie.com'), true);
});

test('stripAllHtml removes all markup cleanly', () => {
  assert.equal(stripAllHtml('<b>Hello</b> <script>x</script>World'), 'Hello World');
});

test('checkRateLimit enforces window ceiling', () => {
  const key = `test-${Date.now()}`;
  assert.equal(checkRateLimit(key, { limit: 2, windowMs: 10000 }).allowed, true);
  assert.equal(checkRateLimit(key, { limit: 2, windowMs: 10000 }).allowed, true);
  assert.equal(checkRateLimit(key, { limit: 2, windowMs: 10000 }).allowed, false);
});

test('hashIp produces deterministic non-raw digest', () => {
  const digest = hashIp('203.0.113.42');
  assert.equal(digest.length, 32);
  assert.equal(digest.includes('203.0.113.42'), false);
});
