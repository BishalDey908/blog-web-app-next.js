'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import hljs from 'highlight.js/lib/common';
import 'highlight.js/styles/github-dark.css';
import { Check, Copy } from 'lucide-react';

export function CodeBlock({ code = '', language = '' }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const { highlightedHtml, detectedLang, isShell } = useMemo(() => {
    const cleanLang = (language || '').replace(/^language-/, '').trim();
    const shellLang = ['bash', 'sh', 'shell', 'zsh', 'console', 'terminal'].includes(cleanLang.toLowerCase());
    try {
      if (cleanLang && hljs.getLanguage(cleanLang)) {
        const res = hljs.highlight(code, { language: cleanLang, ignoreIllegals: true });
        return { highlightedHtml: res.value, detectedLang: cleanLang, isShell: shellLang };
      }
      const auto = hljs.highlightAuto(code);
      return { highlightedHtml: auto.value, detectedLang: auto.language || 'code', isShell: shellLang };
    } catch {
      return {
        highlightedHtml: code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
        detectedLang: cleanLang || 'text',
        isShell: shellLang,
      };
    }
  }, [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <div className="not-prose my-7 overflow-hidden rounded-[3px] bg-[#0E0E10] text-stone-200">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-stone-400">
          {isShell ? 'shell' : detectedLang}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-300 transition-colors hover:text-[#ff8c75]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {copied ? 'Code copied to clipboard' : ''}
      </span>

      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.68]">
        <code
          className={`hljs language-${detectedLang}`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
}
