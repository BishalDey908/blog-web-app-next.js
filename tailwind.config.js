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
          DEFAULT: '#0E0E10',
          deep: '#08080A',
          card: '#161619',
          border: 'rgba(255, 255, 255, 0.14)',
        },
        signal: {
          DEFAULT: 'var(--accent-primary)',
          bright: '#F05236',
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
        display: ['"Sora Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: {
        publication: '1320px',
        article: '70ch',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '70ch',
            color: 'var(--text-primary)',
            fontSize: '1.05rem',
            lineHeight: '1.78',
            a: {
              color: 'var(--text-primary)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              textDecorationColor: 'var(--accent-primary)',
              textDecorationThickness: '1.5px',
              fontWeight: '500',
              transition: 'color 140ms ease',
              '&:hover': {
                color: 'var(--accent-primary)',
              },
            },
            'h1, h2, h3, h4': {
              fontFamily: '"Sora Variable", "Inter Variable", system-ui, sans-serif',
              color: 'var(--text-primary)',
              letterSpacing: '-0.025em',
              scrollMarginTop: '5.5rem',
            },
            h2: {
              marginTop: '2.75rem',
              paddingTop: '0.75rem',
              borderTop: '2px solid var(--text-primary)',
            },
            code: {
              fontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
              fontSize: '0.85em',
              backgroundColor: 'var(--bg-subtle)',
              padding: '0.15rem 0.35rem',
              borderRadius: '0.15rem',
              fontWeight: '500',
              color: 'var(--text-primary)',
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            pre: {
              backgroundColor: '#0E0E10',
              color: '#F2F1EE',
              borderRadius: '0.15rem',
            },
            blockquote: {
              borderLeftWidth: '3px',
              borderLeftColor: 'var(--accent-primary)',
              paddingLeft: '1.25rem',
              color: 'var(--text-primary)',
              fontStyle: 'normal',
              fontSize: '1.15rem',
              lineHeight: '1.6',
              fontWeight: '500',
            },
            table: {
              borderCollapse: 'collapse',
              width: '100%',
            },
            'thead th': {
              borderBottom: '2px solid var(--text-primary)',
              padding: '0.65rem 0.75rem',
              textTransform: 'uppercase',
              fontSize: '0.72rem',
              letterSpacing: '0.06em',
            },
            'tbody td': {
              borderBottom: '1px solid var(--border-default)',
              padding: '0.6rem 0.75rem',
            },
            hr: {
              borderColor: 'var(--border-strong)',
            },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
