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
        obsidian: {
          DEFAULT: '#0A1120',
          deep: '#050911',
          card: '#0F172A',
          border: 'rgba(148, 163, 184, 0.16)',
        },
        signal: {
          DEFAULT: 'var(--accent-cyan)',
          bright: '#22D3EE',
        },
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
        display: ['"Space Grotesk Variable"', '"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: {
        publication: '1320px',
        article: '72ch',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '72ch',
            color: 'var(--text-primary)',
            lineHeight: '1.75',
            a: {
              color: 'var(--accent-primary)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              textDecorationColor: 'var(--accent-soft)',
              fontWeight: '500',
              transition: 'color 150ms ease, text-decoration-color 150ms ease',
              '&:hover': {
                color: 'var(--accent-hover)',
                textDecorationColor: 'var(--accent-hover)',
              },
            },
            'h1, h2, h3, h4': {
              fontFamily: '"Space Grotesk Variable", "Plus Jakarta Sans Variable", system-ui, sans-serif',
              color: 'var(--text-primary)',
              letterSpacing: '-0.025em',
              scrollMarginTop: '6rem',
            },
            h2: {
              marginTop: '2.5rem',
              paddingBottom: '0.45rem',
              borderBottom: '1px solid var(--border-default)',
            },
            code: {
              fontFamily: '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, monospace',
              fontSize: '0.86em',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-default)',
              padding: '0.15rem 0.4rem',
              borderRadius: '0.3rem',
              fontWeight: '500',
              color: 'var(--accent-ink)',
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            pre: {
              backgroundColor: '#0A1120',
              color: '#E2E8F0',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              borderRadius: '0.625rem',
            },
            blockquote: {
              borderLeftWidth: '3px',
              borderLeftColor: 'var(--accent-primary)',
              backgroundColor: 'var(--accent-soft)',
              padding: '0.9rem 1.25rem',
              borderRadius: '0 0.5rem 0.5rem 0',
              color: 'var(--text-primary)',
              fontStyle: 'normal',
            },
            table: {
              borderCollapse: 'collapse',
              width: '100%',
            },
            'thead th': {
              backgroundColor: 'var(--bg-subtle)',
              borderBottom: '1px solid var(--border-strong)',
              padding: '0.65rem 0.8rem',
            },
            'tbody td': {
              borderBottom: '1px solid var(--border-default)',
              padding: '0.6rem 0.8rem',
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
