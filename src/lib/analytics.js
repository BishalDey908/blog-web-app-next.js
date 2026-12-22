export function parseUserAgent(ua = '') {
  const s = String(ua || '');
  const isBot = /bot|crawl|spider|slurp|headless|lighthouse|curl|wget|python-requests/i.test(s);

  let deviceType = 'desktop';
  if (/ipad|tablet|playbook|silk/i.test(s)) deviceType = 'tablet';
  else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(s)) deviceType = 'mobile';

  let browser = 'Other';
  if (/edg\//i.test(s)) browser = 'Edge';
  else if (/firefox\//i.test(s)) browser = 'Firefox';
  else if (/chrome\/|crios\//i.test(s)) browser = 'Chrome';
  else if (/safari\//i.test(s)) browser = 'Safari';

  let os = 'Other';
  if (/windows/i.test(s)) os = 'Windows';
  else if (/mac os x|macintosh/i.test(s)) os = 'macOS';
  else if (/android/i.test(s)) os = 'Android';
  else if (/iphone|ipad|ios/i.test(s)) os = 'iOS';
  else if (/linux/i.test(s)) os = 'Linux';

  return { isBot, deviceType, browser, os };
}

export function extractReferrerDomain(referrer = '') {
  if (!referrer) return null;
  try {
    const parsed = new URL(referrer);
    return parsed.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}
