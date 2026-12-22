'use client';

import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import { common, createLowlight } from 'lowlight';
import {
  Bold,
  Code,
  Code2,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo,
  Table as TableIcon,
  Undo,
  Video,
  FileCode2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

const lowlight = createLowlight(common);

function ToolbarButton({ active, onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded text-xs transition-colors',
        active ? 'bg-accent-soft text-accent' : 'text-ink-muted hover:bg-subtle hover:text-ink'
      )}
    >
      {children}
    </button>
  );
}

export function TiptapEditor({
  initialHtml = '',
  initialJson = null,
  onChange,
  onOpenMediaPicker,
}) {
  const [sourceMode, setSourceMode] = useState(false);
  const [rawHtml, setRawHtml] = useState(initialHtml);
  const [htmlModalOpen, setHtmlModalOpen] = useState(false);
  const [customHtmlInput, setCustomHtmlInput] = useState('');
  const [codeLang, setCodeLang] = useState('javascript');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [2, 3, 4] },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer' },
      }),
      Image.configure({
        HTMLAttributes: { loading: 'lazy', class: 'rounded-lg border border-border' },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      CodeBlockLowlight.configure({ lowlight, defaultLanguage: 'javascript' }),
      Youtube.configure({ controls: true, nocookie: true }),
      Placeholder.configure({
        placeholder: 'Write your security research, methodology, or advisory...',
      }),
    ],
    content: initialJson || initialHtml || '<p></p>',
    editorProps: {
      attributes: {
        class:
          'prose prose-slate dark:prose-invert max-w-none min-h-[420px] px-5 py-4 focus:outline-none',
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      const json = ed.getJSON();
      setRawHtml(html);
      onChange?.({ html, json });
    },
  });

  useEffect(() => {
    if (editor && initialHtml && editor.isEmpty) {
      editor.commands.setContent(initialJson || initialHtml);
      setRawHtml(initialHtml);
    }
  }, [editor, initialHtml, initialJson]);

  const insertLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes('link').href || '';
    const url = window.prompt('Enter destination URL (https://...)', prev);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const insertImageByUrl = () => {
    if (!editor) return;
    if (onOpenMediaPicker) {
      onOpenMediaPicker((asset) => {
        editor.chain().focus().setImage({ src: asset.secureUrl || asset.url, alt: asset.altText || '' }).run();
      });
      return;
    }
    const url = window.prompt('Enter image URL');
    if (!url) return;
    const alt = window.prompt('Enter image alt text (for SEO & accessibility)') || '';
    editor.chain().focus().setImage({ src: url, alt }).run();
  };

  const insertVideo = () => {
    if (!editor) return;
    const url = window.prompt('Enter YouTube video URL');
    if (!url) return;
    editor.chain().focus().setYoutubeVideo({ src: url }).run();
  };

  const insertCustomHtml = () => {
    if (!editor || !customHtmlInput.trim()) return;
    editor.chain().focus().insertContent(customHtmlInput).run();
    setCustomHtmlInput('');
    setHtmlModalOpen(false);
  };

  const toggleSourceMode = () => {
    if (!editor) return;
    if (sourceMode) {
      editor.commands.setContent(rawHtml);
      onChange?.({ html: rawHtml, json: editor.getJSON() });
      setSourceMode(false);
    } else {
      setRawHtml(editor.getHTML());
      setSourceMode(true);
    }
  };

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-subtle/40 px-2.5 py-2">
        <ToolbarButton
          title="Heading 2"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 3"
          active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton
          title="Bold"
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic"
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Inline Code"
          active={editor.isActive('code')}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="h-4 w-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton
          title="Bullet List"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered List"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Blockquote"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton title="Insert Link" active={editor.isActive('link')} onClick={insertLink}>
          <Link2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton title="Insert Image" active={false} onClick={insertImageByUrl}>
          <ImageIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Insert Table"
          active={editor.isActive('table')}
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        >
          <TableIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton title="Embed YouTube Video" active={false} onClick={insertVideo}>
          <Video className="h-4 w-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <select
          aria-label="Code block language"
          value={codeLang}
          onChange={(e) => setCodeLang(e.target.value)}
          className="h-7 rounded border border-border bg-surface px-1.5 font-mono text-[11px] text-ink"
        >
          <option value="javascript">JS</option>
          <option value="python">Python</option>
          <option value="bash">Bash</option>
          <option value="sql">SQL</option>
          <option value="json">JSON</option>
          <option value="c">C / C++</option>
          <option value="go">Go</option>
          <option value="yaml">YAML</option>
        </select>
        <ToolbarButton
          title="Code Block"
          active={editor.isActive('codeBlock')}
          onClick={() => editor.chain().focus().toggleCodeBlock({ language: codeLang }).run()}
        >
          <Code2 className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton title="Insert Custom HTML Block" active={false} onClick={() => setHtmlModalOpen(true)}>
          <FileCode2 className="h-4 w-4" />
        </ToolbarButton>

        <div className="ml-auto flex items-center gap-1">
          <ToolbarButton title="Undo" active={false} onClick={() => editor.chain().focus().undo().run()}>
            <Undo className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton title="Redo" active={false} onClick={() => editor.chain().focus().redo().run()}>
            <Redo className="h-4 w-4" />
          </ToolbarButton>
          <button
            type="button"
            onClick={toggleSourceMode}
            className="ml-1 rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-muted hover:text-ink"
          >
            {sourceMode ? 'Visual' : 'HTML'}
          </button>
        </div>
      </div>

      {sourceMode ? (
        <textarea
          value={rawHtml}
          onChange={(e) => {
            setRawHtml(e.target.value);
            onChange?.({ html: e.target.value, json: editor.getJSON() });
          }}
          rows={18}
          className="w-full bg-canvas p-4 font-mono text-xs text-ink focus:outline-none"
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      <Modal
        open={htmlModalOpen}
        onClose={() => setHtmlModalOpen(false)}
        title="Insert Custom HTML Block"
        description="HTML is sanitized server-side (callouts, tables, and safe embeds are preserved; scripts are stripped)."
      >
        <div className="space-y-4">
          <Textarea
            label="HTML Snippet"
            rows={6}
            value={customHtmlInput}
            onChange={(e) => setCustomHtmlInput(e.target.value)}
            placeholder='<div data-callout="warning"><p>Authorization required before running scans.</p></div>'
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setHtmlModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={insertCustomHtml}>Insert HTML</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
