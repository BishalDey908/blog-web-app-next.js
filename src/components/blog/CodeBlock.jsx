'use client';

import { useMemo, useState } from 'react';
import hljs from 'highlight.js/lib/common';
import 'highlight.js/styles/github-dark.css';
import { Check, Copy, Terminal } from 'lucide-react';

export function CodeBlock({ code = '', language = '' }) {
  const [copied, setCopied] = useState(false);

  const { highlightedHtml, detectedLang } = useMemo(() => {
    const cleanLang = (language || '').replace(/^language-/, '').trim();
    try {
      if (cleanLang && hljs.getLanguage(cleanLang)) {
        const res = hljs.highlight(code, { language: cleanLang, ignoreIllegals: true });
        return { highlightedHtml: res.value, detectedLang: cleanLang };
      }
      const auto = hljs.highlightAuto(code);
      return { highlightedHtml: auto.value, detectedLang: auto.language || 'code' };
    } catch {
      return {
        highlightedHtml: code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
        detectedLang: cleanLang || 'text',
      };
    }
  }, [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  return (
    <div className="not-prose my-6 overflow-hidden rounded-lg border border-border bg-[#0B1120] text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
          <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          {detectedLang}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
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
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code
          className={`hljs language-${detectedLang}`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
}
