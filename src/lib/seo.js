function stripAllHtml(input) {
  return String(input || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

/**
 * Computes Flesch Reading Ease score on extracted plain text.
 * Technical security prose naturally scores ~35-60; we report this transparently.
 */
export function computeReadability(text) {
  const clean = String(text || '').trim();
  if (!clean) {
    return { score: 0, label: 'No Content', wordCount: 0, sentenceCount: 0 };
  }

  const words = clean.split(/\s+/).filter(Boolean);
  const sentences = clean.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences.length);
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

  const rawScore = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / Math.max(1, wordCount));
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let label = 'Technical / Academic';
  if (score >= 70) label = 'Accessible';
  else if (score >= 50) label = 'Standard Editorial';
  else if (score >= 30) label = 'Technical / Specialized';

  return { score, label, wordCount, sentenceCount };
}

export function extractLinksFromHtml(html) {
  const links = [];
  const regex = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(String(html || ''))) !== null) {
    links.push({
      url: match[1].trim(),
      anchorText: stripAllHtml(match[2]).slice(0, 120),
    });
  }
  return links;
}

export function analyzeHeadingHierarchy(html) {
  const headings = [];
  const regex = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match;
  while ((match = regex.exec(String(html || ''))) !== null) {
    headings.push({ level: Number(match[1]), text: stripAllHtml(match[2]) });
  }

  const issues = [];
  if (headings.some((h) => h.level === 1)) {
    issues.push('Avoid <h1> inside article body; the page title already serves as the sole <h1>.');
  }
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level - headings[i - 1].level > 1) {
      issues.push(
        `Skipped heading level from <h${headings[i - 1].level}> to <h${headings[i].level}> near "${headings[i].text.slice(0, 40)}".`
      );
    }
  }
  if (headings.length === 0) {
    issues.push('No subheadings (<h2>/<h3>) detected; adding headings improves TOC and scannability.');
  }

  return { headings, issues };
}

export function findImagesMissingAlt(html) {
  const missing = [];
  const imgRegex = /<img\b([^>]*)>/gi;
  let match;
  while ((match = imgRegex.exec(String(html || ''))) !== null) {
    const attrs = match[1];
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    if (!altMatch || !altMatch[1].trim()) {
      const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
      missing.push(srcMatch ? srcMatch[1] : 'inline-image');
    }
  }
  return missing;
}

/**
 * Performs comprehensive SEO validation + editorial recommendations for an article.
 * Clearly separates hard validation errors/warnings from advisory recommendations.
 */
export function analyzePostSeo(post, candidatePosts = []) {
  const seoTitle = (post?.seo?.seoTitle || post?.title || '').trim();
  const metaDesc = (post?.seo?.metaDescription || post?.excerpt || '').trim();
  const focusKeyword = (post?.seo?.focusKeyword || '').trim().toLowerCase();
  const contentHtml = post?.contentHtml || '';
  const contentText = post?.contentText || stripAllHtml(contentHtml);

  const validations = [];
  const recommendations = [];
  let score = 100;

  // --- Hard Validations ---
  if (!post?.seo?.seoTitle) {
    validations.push({ status: 'warn', label: 'Missing custom SEO title (using article title fallback).' });
    score -= 8;
  } else if (seoTitle.length < 30 || seoTitle.length > 65) {
    validations.push({
      status: 'warn',
      label: `SEO title length is ${seoTitle.length} chars (recommended 35–60 chars).`,
    });
    score -= 6;
  } else {
    validations.push({ status: 'pass', label: `SEO title length optimal (${seoTitle.length} chars).` });
  }

  if (!post?.seo?.metaDescription) {
    validations.push({ status: 'fail', label: 'Missing meta description.' });
    score -= 15;
  } else if (metaDesc.length < 110 || metaDesc.length > 165) {
    validations.push({
      status: 'warn',
      label: `Meta description length is ${metaDesc.length} chars (recommended 120–160 chars).`,
    });
    score -= 7;
  } else {
    validations.push({ status: 'pass', label: `Meta description length optimal (${metaDesc.length} chars).` });
  }

  if (post?.featuredImage && !post.featuredImage.altText?.trim()) {
    validations.push({ status: 'fail', label: 'Featured image is missing alt text.' });
    score -= 10;
  } else if (post?.featuredImage) {
    validations.push({ status: 'pass', label: 'Featured image has descriptive alt text.' });
  }

  const bodyImgsMissingAlt = findImagesMissingAlt(contentHtml);
  if (bodyImgsMissingAlt.length > 0) {
    validations.push({
      status: 'fail',
      label: `${bodyImgsMissingAlt.length} inline image(s) missing alt text.`,
    });
    score -= 10;
  } else {
    validations.push({ status: 'pass', label: 'All inline images include alt attributes.' });
  }

  const headingAudit = analyzeHeadingHierarchy(contentHtml);
  if (headingAudit.issues.length > 0) {
    for (const issue of headingAudit.issues) {
      validations.push({ status: 'warn', label: issue });
    }
    score -= Math.min(12, headingAudit.issues.length * 4);
  } else {
    validations.push({ status: 'pass', label: 'Heading hierarchy is semantically valid.' });
  }

  // --- Advisory Recommendations ---
  const readability = computeReadability(contentText);
  if (readability.wordCount < 350) {
    recommendations.push({
      status: 'warn',
      label: `Word count is ${readability.wordCount}. Technical deep-dives typically perform best at 600+ words.`,
    });
    score -= 8;
  } else {
    recommendations.push({
      status: 'pass',
      label: `Word count (${readability.wordCount}) and readability (${readability.score}/100 · ${readability.label}) look solid.`,
    });
  }

  if (focusKeyword) {
    const inTitle = seoTitle.toLowerCase().includes(focusKeyword);
    const inSlug = (post?.slug || '').toLowerCase().includes(focusKeyword.replace(/\s+/g, '-'));
    const inBody = contentText.toLowerCase().includes(focusKeyword);
    if (inTitle && inBody) {
      recommendations.push({ status: 'pass', label: `Focus keyword "${focusKeyword}" appears in title and body.` });
    } else {
      recommendations.push({
        status: 'warn',
        label: `Include focus keyword "${focusKeyword}" in ${!inTitle ? 'SEO title' : ''}${!inTitle && !inSlug ? ' and ' : ''}${!inSlug ? 'URL slug' : ''}.`,
      });
      score -= 6;
    }
  } else {
    recommendations.push({
      status: 'warn',
      label: 'Set a focus keyword to evaluate topical alignment.',
    });
    score -= 5;
  }

  // Internal linking suggestions based on matching category or overlapping keywords
  const existingLinks = extractLinksFromHtml(contentHtml).map((l) => l.url);
  const internalSuggestions = candidatePosts
    .filter((other) => other.id !== post?.id && other.slug)
    .filter((other) => !existingLinks.some((u) => u.includes(`/blog/${other.slug}`)))
    .map((other) => {
      let relevance = 0;
      if (other.categoryId && other.categoryId === post?.categoryId) relevance += 2;
      if (focusKeyword && other.title.toLowerCase().includes(focusKeyword)) relevance += 3;
      return { id: other.id, title: other.title, slug: other.slug, relevance };
    })
    .filter((item) => item.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 4);

  return {
    score: Math.max(0, Math.min(100, score)),
    validations,
    recommendations,
    readability,
    headingCount: headingAudit.headings.length,
    internalSuggestions,
  };
}
