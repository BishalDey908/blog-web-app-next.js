import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function LoginRedirectPage({ searchParams }) {
  const sp = await searchParams;
  const next = typeof sp?.next === 'string' && sp.next.startsWith('/') && !sp.next.startsWith('//')
    ? sp.next
    : '';
  redirect(next ? `/auth/login?next=${encodeURIComponent(next)}` : '/auth/login');
}
