import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Console',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login');
  }

  let siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'ZeroTrace';
  try {
    const settings = await prisma.siteSetting.findUnique({
      where: { id: 'default' },
      select: { siteName: true },
    });
    if (settings?.siteName) siteName = settings.siteName;
  } catch {
    // Fallback to env siteName
  }

  return (
    <AdminShell user={user} siteName={siteName}>
      {children}
    </AdminShell>
  );
}
