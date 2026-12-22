'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  SearchCheck,
  Settings,
  Shield,
  Tag,
  Users,
  X,
  ExternalLink,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/posts', label: 'Articles', icon: FileText },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/tags', label: 'Tags', icon: Tag },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/seo', label: 'SEO & Redirects', icon: SearchCheck },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/comments', label: 'Comments & Reports', icon: MessageSquare },
  { href: '/admin/ads', label: 'Advertisements', icon: Megaphone },
  { href: '/admin/newsletter', label: 'Newsletter', icon: Mail },
  { href: '/admin/authors', label: 'Authors', icon: Users },
  { href: '/admin/users', label: 'Users & RBAC', icon: Shield },
  { href: '/admin/logs', label: 'Audit Logs', icon: Activity },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
];

export function AdminShell({ user, siteName = 'ZeroTrace', children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link href="/admin" className="mb-6 flex items-center gap-2.5 px-2 text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-accent">
            <Shield className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-sm font-bold leading-none">{siteName} CMS</span>
            <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">
              {user.role?.name}
            </span>
          </div>
        </Link>

        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors',
                  active
                    ? 'bg-accent-soft text-accent-ink dark:text-accent'
                    : 'text-ink-muted hover:bg-subtle hover:text-ink'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <div className="px-2">
          <p className="truncate text-xs font-semibold text-ink">{user.name}</p>
          <p className="truncate text-[11px] text-ink-faint">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-status-danger"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">{navContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 border-r border-border bg-surface">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-3 rounded p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-md border border-border p-1.5 text-ink-muted lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link
              href="/admin/posts/new"
              className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover dark:text-slate-950"
            >
              + New Article
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs text-ink-muted hover:text-ink"
            >
              View Site <ExternalLink className="h-3 w-3" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
