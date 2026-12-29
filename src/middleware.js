import { NextResponse } from 'next/server';

const SESSION_COOKIE_NAME = 'zt_session';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1. Edge cookie gate for /admin routes
  if (pathname === '/admin/login') {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const targetUrl = new URL(sessionCookie ? '/admin' : '/auth/login', request.url);
    return NextResponse.redirect(targetUrl);
  }

  if (pathname.startsWith('/admin')) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 2. Skip redirect lookup for internal, API, auth, or static files
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/auth/') ||
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt' ||
    pathname === '/rss.xml' ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  // 3. Check active 301/302 redirect rules managed in Admin SEO Console
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 350);
    const lookupUrl = new URL(`/api/redirects/resolve?path=${encodeURIComponent(pathname)}`, request.url);
    const res = await fetch(lookupUrl, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data?.redirect?.targetPath) {
        const dest = data.redirect.targetPath.startsWith('http')
          ? data.redirect.targetPath
          : new URL(data.redirect.targetPath, request.url);
        return NextResponse.redirect(dest, data.redirect.statusCode || 301);
      }
    }
  } catch {
    // Never block normal page rendering if redirect resolver times out
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
