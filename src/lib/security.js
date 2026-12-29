import crypto from 'node:crypto';
import sanitizeHtml from 'sanitize-html';

const ALLOWED_ARTICLE_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br', 'hr', 'blockquote', 'pre', 'code',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'strong', 'b', 'em', 'i', 'u', 's', 'del', 'mark', 'sub', 'sup', 'kbd',
  'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
  'details', 'summary', 'div', 'span', 'iframe',
];

const ALLOWED_IFRAME_HOSTS = [
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
];

/**
 * Sanitizes rich-text HTML authored in Tiptap or custom HTML blocks,
 * stripping XSS vectors, inline event handlers, and untrusted embeds.
 */
export function sanitizeArticleHtml(dirtyHtml) {
  if (!dirtyHtml) return '';
  return sanitizeHtml(String(dirtyHtml), {
    allowedTags: ALLOWED_ARTICLE_TAGS,
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      code: ['class'],
      pre: ['class'],
      h1: ['id'],
      h2: ['id'],
      h3: ['id'],
      h4: ['id'],
      div: ['class', 'data-callout', 'data-type'],
      span: ['class'],
      th: ['colspan', 'rowspan', 'align'],
      td: ['colspan', 'rowspan', 'align'],
      iframe: ['src', 'title', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https', 'data'],
      iframe: ['https'],
    },
    allowedIframeHostnames: ALLOWED_IFRAME_HOSTS,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || '';
        const isExternal = /^https?:\/\//i.test(href);
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {}),
          },
        };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: attribs.loading || 'lazy',
        },
      }),
    },
  });
}

/**
 * Strips all HTML tags from plain text inputs (comments, contact forms, titles).
 */
export function stripAllHtml(input) {
  return sanitizeHtml(String(input || ''), { allowedTags: [], allowedAttributes: {} }).trim();
}

export function hashIp(ip) {
  const salt = process.env.ANALYTICS_IP_SALT || process.env.SESSION_SECRET || 'zerotrace-default-salt';
  return crypto.createHash('sha256').update(`${salt}:${ip || 'unknown'}`).digest('hex').slice(0, 32);
}

export function extractClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

// In-memory sliding-window rate limiter (suitable for single-node; pair with Redis in multi-region)
const rateBuckets = new Map();

export function checkRateLimit(key, { limit = 20, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const bucket = rateBuckets.get(key) || [];
  const valid = bucket.filter((ts) => now - ts < windowMs);

  if (valid.length >= limit) {
    rateBuckets.set(key, valid);
    return { allowed: false, remaining: 0, retryAfterMs: windowMs - (now - valid[0]) };
  }

  valid.push(now);
  rateBuckets.set(key, valid);

  // Periodic cleanup to bound memory
  if (rateBuckets.size > 5000) {
    for (const [k, timestamps] of rateBuckets.entries()) {
      const active = timestamps.filter((ts) => now - ts < windowMs);
      if (active.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, active);
    }
  }

  return { allowed: true, remaining: limit - valid.length, retryAfterMs: 0 };
}

export function assertSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Non-browser or same-origin navigation without Origin header
  const host = request.headers.get('host');
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0].trim();
  if (!host && !forwardedHost) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host || (Boolean(forwardedHost) && parsedOrigin.host === forwardedHost);
  } catch {
    return false;
  }
}
