'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import hljs from 'highlight.js/lib/common';
import 'highlight.js/styles/github-dark.css';
import { Check, Copy, Terminal } from 'lucide-react';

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
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-slate-800/90 bg-[#0A1120] text-slate-200 shadow-lg shadow-slate-950/15">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
            <Terminal className="h-3 w-3" aria-hidden="true" />
            {isShell ? 'terminal' : detectedLang}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[10.5px] font-medium text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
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
