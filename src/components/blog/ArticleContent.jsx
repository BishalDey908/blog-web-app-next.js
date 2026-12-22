'use client';

import parse, { domToReact } from 'html-react-parser';
import { CodeBlock } from './CodeBlock';

function extractTextContent(node) {
  if (!node) return '';
  if (node.type === 'text') return node.data || '';
  if (Array.isArray(node.children)) {
    return node.children.map(extractTextContent).join('');
  }
  return '';
}

export function ArticleContent({ html }) {
  if (!html) return null;

  const options = {
    replace: (domNode) => {
      if (domNode.name === 'pre' && Array.isArray(domNode.children)) {
        const codeNode = domNode.children.find((child) => child.name === 'code');
        if (codeNode) {
          const rawCode = extractTextContent(codeNode).replace(/\n$/, '');
          const className = codeNode.attribs?.class || '';
          return <CodeBlock code={rawCode} language={className} />;
        }
      }
      if (domNode.name === 'table') {
        return (
          <div className="my-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">{domToReact(domNode.children, options)}</table>
          </div>
        );
      }
      return undefined;
    },
  };

  return (
    <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-semibold prose-p:leading-[1.78] prose-img:rounded-lg prose-img:border prose-img:border-border">
      {parse(html, options)}
    </div>
  );
}
