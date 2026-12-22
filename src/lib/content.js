import { sanitizeArticleHtml, stripAllHtml } from './security.js';
import { slugify } from './utils.js';

/**
 * Sanitizes article HTML, assigns deterministic heading IDs (`h2`, `h3`, `h4`),
 * and extracts a structured Table of Contents array.
 */
export function prepareArticleForRender(rawHtml) {
  const cleanHtml = sanitizeArticleHtml(rawHtml || '');
  const tocItems = [];
  const usedIds = new Map();

  const processedHtml = cleanHtml.replace(
    /<h([2-4])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (fullMatch, levelStr, attrs, innerHtml) => {
      const level = Number(levelStr);
      const text = stripAllHtml(innerHtml).replace(/\s+/g, ' ').trim();
      if (!text) return fullMatch;

      const existingIdMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      let baseId = existingIdMatch ? slugify(existingIdMatch[1]) : slugify(text);
      if (!baseId) baseId = `section-${tocItems.length + 1}`;

      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const uniqueId = count === 0 ? baseId : `${baseId}-${count + 1}`;

      tocItems.push({ id: uniqueId, text, level });

      const cleanAttrs = attrs.replace(/\sid=["'][^"']*["']/gi, '');
      return `<h${level}${cleanAttrs} id="${uniqueId}">${innerHtml}</h${level}>`;
    }
  );

  return {
    html: processedHtml,
    tocItems,
  };
}
