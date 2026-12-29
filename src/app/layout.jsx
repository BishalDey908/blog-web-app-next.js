import { Suspense } from 'react';
import '@fontsource-variable/sora';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/ibm-plex-mono/700.css';
import './globals.css';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import { ToastProvider } from '@/components/ui/Toast';
import { RouteLoader } from '@/components/layout/RouteLoader';
import { getSiteUrl } from '@/lib/utils';

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${process.env.NEXT_PUBLIC_SITE_NAME || 'Rootcause'} — Cybersecurity Research & Ethical Hacking`,
    template: `%s | ${process.env.NEXT_PUBLIC_SITE_NAME || 'Rootcause'}`,
  },
  description:
    'Independent cybersecurity publication featuring vulnerability research, penetration testing methodologies, ethical hacking write-ups, and defensive engineering.',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('zt-theme');var r=document.documentElement;if(t==='dark'){r.classList.add('dark');}else{r.classList.remove('dark');}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <ThemeProvider defaultTheme="light">
          <ToastProvider>
            <Suspense fallback={null}>
              <RouteLoader />
            </Suspense>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
