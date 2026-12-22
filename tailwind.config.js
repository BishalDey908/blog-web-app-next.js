/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        subtle: 'var(--bg-subtle)',
        ink: {
          DEFAULT: 'var(--text-primary)',
          muted: 'var(--text-secondary)',
          faint: 'var(--text-muted)',
        },
        border: {
          DEFAULT: 'var(--border-default)',
          strong: 'var(--border-strong)',
        },
        accent: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-hover)',
          soft: 'var(--accent-soft)',
          ink: 'var(--accent-ink)',
        },
        status: {
          success: 'var(--status-success)',
          warning: 'var(--status-warning)',
          danger: 'var(--status-danger)',
          info: 'var(--status-info)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader Variable"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: {
        publication: '1280px',
        article: '74ch',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '74ch',
            color: 'var(--text-primary)',
            a: {
              color: 'var(--accent-primary)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              fontWeight: '500',
            },
            'h1, h2, h3, h4': {
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              scrollMarginTop: '5.5rem',
            },
            code: {
              fontFamily: 'var(--font-mono)',
              backgroundColor: 'var(--bg-subtle)',
              padding: '0.15rem 0.35rem',
              borderRadius: '0.25rem',
              fontWeight: '500',
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            pre: {
              backgroundColor: '#0B1120',
              color: '#E2E8F0',
              border: '1px solid var(--border-default)',
              borderRadius: '0.5rem',
            },
            blockquote: {
              borderLeftColor: 'var(--accent-primary)',
              color: 'var(--text-secondary)',
              fontStyle: 'normal',
            },
            hr: {
              borderColor: 'var(--border-default)',
            },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
