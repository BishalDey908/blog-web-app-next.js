import test from 'node:test';
import assert from 'node:assert/strict';
import { validateImageBuffer } from '../src/lib/media.js';

test('validateImageBuffer accepts valid PNG magic bytes', () => {
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  assert.doesNotThrow(() => validateImageBuffer(pngHeader, 'image/png'));
});

test('validateImageBuffer rejects HTML/script payload disguised as image/png', () => {
  const spoofed = Buffer.from('<script>alert("xss")</script>');
  assert.throws(() => validateImageBuffer(spoofed, 'image/png'), /signature/i);
});

test('validateImageBuffer rejects disallowed MIME types like SVG', () => {
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  assert.throws(() => validateImageBuffer(svg, 'image/svg+xml'), /Unsupported image format/i);
});
