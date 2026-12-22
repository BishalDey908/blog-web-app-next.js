import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePostSeo, analyzeHeadingHierarchy, findImagesMissingAlt, escapeXml } from '../src/lib/seo.js';

test('analyzeHeadingHierarchy flags h1 in body and skipped heading levels', () => {
  const html = '<h1>Bad H1</h1><h2>Section</h2><h4>Skipped H3</h4>';
  const res = analyzeHeadingHierarchy(html);
  assert.equal(res.issues.length, 2);
});

test('findImagesMissingAlt detects missing or empty alt attributes', () => {
  const html = '<img src="/a.webp" alt="Valid alt"><img src="/b.webp"><img src="/c.webp" alt="  ">';
  const missing = findImagesMissingAlt(html);
  assert.equal(missing.length, 2);
});

test('analyzePostSeo separates technical validations from recommendations and scores accurately', () => {
  const post = {
    id: 'p1',
    title: 'Defending OAuth2 PKCE Flows',
    slug: 'defending-oauth2-pkce-flows',
    excerpt: 'Practical guide to securing OAuth2 flows.',
    contentHtml: '<h2 id="intro">Intro</h2><p>' + 'security hardening '.repeat(120) + '</p>',
    contentText: 'security hardening '.repeat(120),
    seo: {
      seoTitle: 'Defending OAuth2 PKCE Flows Against Interception',
      metaDescription:
        'A comprehensive engineering breakdown of OAuth2 PKCE security controls, redirect URI matching, and refresh token rotation.',
      focusKeyword: 'oauth2',
    },
  };

  const result = analyzePostSeo(post, []);
  assert.ok(result.score >= 80, `Expected high score, got ${result.score}`);
  assert.ok(Array.isArray(result.validations));
  assert.ok(Array.isArray(result.recommendations));
});

test('escapeXml escapes special XML characters', () => {
  assert.equal(escapeXml(`A & B <"test">`), 'A &amp; B &lt;&quot;test&quot;&gt;');
});
