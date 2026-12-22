'use client';

import { useEffect, useState } from 'react';
import { UploadCloud, Copy, Trash2, Check, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';

export default function AdminMediaPage() {
  const [assets, setAssets] = useState([]);
  const [file, setFile] = useState(null);
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const { toast } = useToast();

  const load = async () => {
    const res = await fetch('/api/admin/media');
    if (res.ok) {
      const data = await res.json();
      setAssets(data.assets || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('altText', altText);
      fd.append('caption', caption);

      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Upload rejected', description: data.error, variant: 'error' });
        return;
      }

      toast({
        title: 'Image optimized & uploaded',
        description: `Converted to WebP (${data.asset.width}x${data.asset.height})`,
        variant: 'success',
      });
      setFile(null);
      setAltText('');
      setCaption('');
      load();
    } finally {
      setUploading(false);
    }
  };

  const updateAlt = async (id, nextAlt) => {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ altText: nextAlt }),
    });
    if (res.ok) {
      toast({ title: 'Alt text updated', variant: 'success' });
      load();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this asset permanently?')) return;
    const res = await fetch(`/api/admin/media/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast({ title: 'Asset deleted', variant: 'success' });
      load();
    }
  };

  const copyUrl = async (asset) => {
    await navigator.clipboard.writeText(asset.secureUrl || asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Media Library &amp; Image Optimizer</h1>
        <p className="text-xs text-ink-muted">
          Uploads automatically strip EXIF metadata, validate magic bytes, resize oversized files, and generate WebP/AVIF
          variants.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">Upload &amp; Optimize Image</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink">Image File (JPEG, PNG, WebP, AVIF, max 10MB)</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-ink-muted file:mr-3 file:rounded-md file:border file:border-border file:bg-subtle file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink"
              />
            </div>
            <Input
              label="Alt Text (SEO & Accessibility)"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Diagram showing SSRF egress proxy boundary"
            />
            <Input
              label="Caption (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Figure 1: Network policy topology"
            />
            <Button type="submit" disabled={uploading || !file}>
              <UploadCloud className="h-4 w-4" /> {uploading ? 'Optimizing...' : 'Upload & Optimize'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {assets.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-xs text-ink-muted">
            <ImageIcon className="mx-auto mb-2 h-8 w-8 text-ink-faint" />
            No media assets uploaded yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <Card key={asset.id} className="overflow-hidden">
              <div className="relative aspect-video w-full border-b border-border bg-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.variantsJson?.thumbnail || asset.secureUrl || asset.url}
                  alt={asset.altText || asset.fileName}
                  className="h-full w-full object-cover"
                />
              </div>
              <CardContent className="space-y-3 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-[11px] font-medium text-ink">{asset.fileName}</span>
                  <Badge variant="neutral">{asset.storageProvider}</Badge>
                </div>
                <p className="font-mono text-[11px] text-ink-faint">
                  {asset.width || '?'}x{asset.height || '?'} · {asset.format?.toUpperCase()} ·{' '}
                  {asset.bytes ? `${Math.round(asset.bytes / 1024)} KB` : '—'}
                </p>
                <input
                  type="text"
                  defaultValue={asset.altText}
                  placeholder="Missing alt text..."
                  onBlur={(e) => {
                    if (e.target.value !== asset.altText) updateAlt(asset.id, e.target.value);
                  }}
                  className="w-full rounded border border-border bg-canvas px-2 py-1 text-xs text-ink"
                />
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] text-ink-muted hover:text-ink"
                  >
                    {copiedId === asset.id ? <Check className="h-3 w-3 text-status-success" /> : <Copy className="h-3 w-3" />}
                    {copiedId === asset.id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="rounded p-1 text-ink-faint hover:text-status-danger"
                    title="Delete asset"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
