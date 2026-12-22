'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, Save, Send, CalendarClock, Copy, Trash2, Image as ImageIcon } from 'lucide-react';
import { TiptapEditor } from './TiptapEditor';
import { SeoInspector } from './SeoInspector';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { slugify } from '@/lib/utils';

export function PostEditorForm({
  initialPost = null,
  categories = [],
  authors = [],
  mediaAssets = [],
}) {
  const isEdit = Boolean(initialPost?.id);
  const router = useRouter();
  const { toast } = useToast();

  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [slugLocked, setSlugLocked] = useState(Boolean(initialPost?.slug));
  const [subtitle, setSubtitle] = useState(initialPost?.subtitle || '');
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [contentHtml, setContentHtml] = useState(initialPost?.contentHtml || '<p></p>');
  const [contentJson, setContentJson] = useState(initialPost?.contentJson || null);
  const [status, setStatus] = useState(initialPost?.status || 'DRAFT');
  const [difficulty, setDifficulty] = useState(initialPost?.difficulty || 'INTERMEDIATE');
  const [scheduledFor, setScheduledFor] = useState(
    initialPost?.scheduledFor ? new Date(initialPost.scheduledFor).toISOString().slice(0, 16) : ''
  );
  const [categoryId, setCategoryId] = useState(initialPost?.categoryId || categories[0]?.id || '');
  const [authorId, setAuthorId] = useState(initialPost?.authorId || authors[0]?.id || '');
  const [featuredImageId, setFeaturedImageId] = useState(initialPost?.featuredImageId || '');
  const [isFeatured, setIsFeatured] = useState(Boolean(initialPost?.isFeatured));
  const [isPinnedTrending, setIsPinnedTrending] = useState(Boolean(initialPost?.isPinnedTrending));
  const [allowComments, setAllowComments] = useState(initialPost?.allowComments ?? true);
  const [tagsInput, setTagsInput] = useState(
    initialPost?.tags?.map((t) => t.tag.name).join(', ') || ''
  );

  // SEO fields
  const [seoTitle, setSeoTitle] = useState(initialPost?.seo?.seoTitle || '');
  const [metaDescription, setMetaDescription] = useState(initialPost?.seo?.metaDescription || '');
  const [focusKeyword, setFocusKeyword] = useState(initialPost?.seo?.focusKeyword || '');
  const [secondaryKeywords, setSecondaryKeywords] = useState(
    initialPost?.seo?.secondaryKeywords?.join(', ') || ''
  );
  const [canonicalUrl, setCanonicalUrl] = useState(initialPost?.seo?.canonicalUrl || '');
  const [ogTitle, setOgTitle] = useState(initialPost?.seo?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(initialPost?.seo?.ogDescription || '');
  const [ogImageUrl, setOgImageUrl] = useState(initialPost?.seo?.ogImageUrl || '');
  const [twitterTitle, setTwitterTitle] = useState(initialPost?.seo?.twitterTitle || '');
  const [twitterDescription, setTwitterDescription] = useState(
    initialPost?.seo?.twitterDescription || ''
  );
  const [twitterCard, setTwitterCard] = useState(initialPost?.seo?.twitterCard || 'summary_large_image');
  const [noIndex, setNoIndex] = useState(Boolean(initialPost?.seo?.noIndex));
  const [noFollow, setNoFollow] = useState(Boolean(initialPost?.seo?.noFollow));
  const [schemaType, setSchemaType] = useState(initialPost?.seo?.schemaType || 'TechArticle');

  const [saving, setSaving] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaSelectCallback, setMediaSelectCallback] = useState(null);

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!slugLocked) {
      setSlug(slugify(val));
    }
  };

  const openMediaModal = (cb) => {
    setMediaSelectCallback(() => cb);
    setMediaModalOpen(true);
  };

  const savePost = async (overrideStatus) => {
    const targetStatus = overrideStatus || status;
    setSaving(true);

    try {
      const payload = {
        title,
        slug: slug || slugify(title),
        subtitle,
        excerpt,
        contentHtml,
        contentJson,
        status: targetStatus,
        difficulty,
        scheduledFor:
          targetStatus === 'SCHEDULED' && scheduledFor ? new Date(scheduledFor).toISOString() : null,
        categoryId,
        authorId,
        featuredImageId: featuredImageId || null,
        isFeatured,
        isPinnedTrending,
        allowComments,
        tagNames: tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        seo: {
          seoTitle,
          metaDescription,
          focusKeyword,
          secondaryKeywords: secondaryKeywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          canonicalUrl,
          ogTitle,
          ogDescription,
          ogImageUrl,
          twitterTitle,
          twitterDescription,
          twitterCard,
          noIndex,
          noFollow,
          schemaType,
        },
      };

      const url = isEdit ? `/api/admin/posts/${initialPost.id}` : '/api/admin/posts';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        toast({ title: 'Save failed', description: data.error, variant: 'error' });
        return;
      }

      setStatus(data.post.status);
      toast({
        title: isEdit ? 'Article updated' : 'Article created',
        description: `Status: ${data.post.status}`,
        variant: 'success',
      });

      if (!isEdit) {
        router.push(`/admin/posts/${data.post.id}`);
      } else {
        router.refresh();
      }
    } catch {
      toast({ title: 'Network error while saving', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    if (!isEdit) return;
    const res = await fetch(`/api/admin/posts/${initialPost.id}/duplicate`, { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.post) {
      toast({ title: 'Article duplicated as draft', variant: 'success' });
      router.push(`/admin/posts/${data.post.id}`);
    } else {
      toast({ title: 'Duplicate failed', description: data.error, variant: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!isEdit) return;
    if (!window.confirm(`Permanently delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/posts/${initialPost.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast({ title: 'Article deleted', variant: 'success' });
      router.push('/admin/posts');
    } else {
      const data = await res.json();
      toast({ title: 'Delete failed', description: data.error, variant: 'error' });
    }
  };

  const selectedFeaturedAsset = mediaAssets.find((m) => m.id === featuredImageId);

  return (
    <div className="space-y-6">
      {/* Sticky Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/posts" className="text-xs font-medium text-ink-muted hover:text-ink">
            &larr; Articles
          </Link>
          <span className="font-mono text-xs text-ink-faint">
            Status: <strong className="text-ink">{status}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEdit && (
            <>
              <Link
                href={`/admin/posts/${initialPost.id}/preview`}
                target="_blank"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-canvas px-3 text-xs font-medium text-ink hover:border-border-strong"
              >
                <Eye className="h-3.5 w-3.5" /> Preview
              </Link>
              <Button variant="outline" size="sm" onClick={handleDuplicate}>
                <Copy className="h-3.5 w-3.5" /> Duplicate
              </Button>
              <Button variant="ghost" size="sm" onClick={handleDelete} className="text-status-danger">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
          <Button variant="secondary" size="sm" disabled={saving} onClick={() => savePost('DRAFT')}>
            <Save className="h-3.5 w-3.5" /> Save Draft
          </Button>
          {status === 'SCHEDULED' && (
            <Button variant="outline" size="sm" disabled={saving} onClick={() => savePost('SCHEDULED')}>
              <CalendarClock className="h-3.5 w-3.5" /> Save Schedule
            </Button>
          )}
          <Button size="sm" disabled={saving} onClick={() => savePost('PUBLISHED')}>
            <Send className="h-3.5 w-3.5" /> {status === 'PUBLISHED' ? 'Update Published' : 'Publish Now'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Main Content Column */}
        <div className="space-y-6 xl:col-span-8">
          <Card>
            <CardContent className="space-y-4 p-5">
              <Input
                label="Article Title"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., Exploiting & Mitigating HTTP/2 Request Smuggling in Reverse Proxies"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="URL Slug"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    setSlug(slugify(e.target.value));
                  }}
                  hint={`/blog/${slug || 'your-slug'}`}
                />
                <Input
                  label="Subtitle"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Optional technical deck or subheading"
                />
              </div>
              <Textarea
                label="Editorial Excerpt"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Concise 1-2 sentence summary shown on cards and RSS feeds..."
              />
            </CardContent>
          </Card>

          {/* Tiptap Editor */}
          <TiptapEditor
            initialHtml={contentHtml}
            initialJson={contentJson}
            onChange={({ html, json }) => {
              setContentHtml(html);
              setContentJson(json);
            }}
            onOpenMediaPicker={(cb) => openMediaModal(cb)}
          />

          {/* Advanced SEO Settings Card */}
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-ink">Search Engine Optimization &amp; Structured Metadata</h2>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={`SEO Title (${seoTitle.length}/60 chars)`}
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Defaults to article title"
                />
                <Input
                  label="Focus Keyword"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="e.g., http request smuggling"
                />
              </div>
              <Textarea
                label={`Meta Description (${metaDescription.length}/160 chars)`}
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Compelling 120-160 character summary for search snippets..."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Secondary Keywords (comma-separated)"
                  value={secondaryKeywords}
                  onChange={(e) => setSecondaryKeywords(e.target.value)}
                  placeholder="reverse proxy, owasp, web security"
                />
                <Input
                  label="Canonical URL (optional)"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder="https://example.com/blog/..."
                />
              </div>

              <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <Input
                  label="Open Graph Title"
                  value={ogTitle}
                  onChange={(e) => setOgTitle(e.target.value)}
                />
                <Input
                  label="Open Graph Image URL"
                  value={ogImageUrl}
                  onChange={(e) => setOgImageUrl(e.target.value)}
                />
                <Textarea
                  label="Open Graph Description"
                  rows={2}
                  value={ogDescription}
                  onChange={(e) => setOgDescription(e.target.value)}
                />
                <Textarea
                  label="Twitter / X Description"
                  rows={2}
                  value={twitterDescription}
                  onChange={(e) => setTwitterDescription(e.target.value)}
                />
              </div>

              <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
                <Select label="Twitter Card" value={twitterCard} onChange={(e) => setTwitterCard(e.target.value)}>
                  <option value="summary_large_image">summary_large_image</option>
                  <option value="summary">summary</option>
                </Select>
                <Select label="JSON-LD Schema Type" value={schemaType} onChange={(e) => setSchemaType(e.target.value)}>
                  <option value="TechArticle">TechArticle</option>
                  <option value="Article">Article</option>
                  <option value="NewsArticle">NewsArticle</option>
                  <option value="HowTo">HowTo</option>
                </Select>
                <div className="flex flex-col justify-center gap-2 pt-4 text-xs">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={noIndex} onChange={(e) => setNoIndex(e.target.checked)} />
                    <span>Robots noindex</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={noFollow} onChange={(e) => setNoFollow(e.target.checked)} />
                    <span>Robots nofollow</span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Publishing Sidebar */}
        <div className="space-y-6 xl:col-span-4">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-ink">Publishing &amp; Taxonomy</h2>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <Select label="Publication Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="DRAFT">Draft</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </Select>

              {status === 'SCHEDULED' && (
                <Input
                  label="Schedule Date & Time"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                />
              )}

              <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>

              <Select label="Author" value={authorId} onChange={(e) => setAuthorId(e.target.value)}>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.displayName}
                  </option>
                ))}
              </Select>

              <Select label="Technical Depth" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="BEGINNER">Foundations</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="RESEARCH">Original Research</option>
              </Select>

              <Input
                label="Tags (comma-separated)"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="ssrf, owasp, cloud"
              />

              <div className="space-y-2 border-t border-border pt-3 text-xs">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                  <span>Feature in Homepage Hero</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isPinnedTrending}
                    onChange={(e) => setIsPinnedTrending(e.target.checked)}
                  />
                  <span>Pin in Trending List</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={allowComments}
                    onChange={(e) => setAllowComments(e.target.checked)}
                  />
                  <span>Allow Reader Comments</span>
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-ink">Featured Image</h2>
            </CardHeader>
            <CardContent className="space-y-3 p-5">
              {selectedFeaturedAsset ? (
                <div className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedFeaturedAsset.secureUrl || selectedFeaturedAsset.url}
                    alt={selectedFeaturedAsset.altText || 'Featured'}
                    className="aspect-video w-full rounded-md border border-border object-cover"
                  />
                  <p className="truncate text-xs text-ink-muted">{selectedFeaturedAsset.fileName}</p>
                  <Button variant="ghost" size="sm" onClick={() => setFeaturedImageId('')}>
                    Remove Featured Image
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-ink-muted">No featured image selected.</p>
              )}

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => openMediaModal((asset) => setFeaturedImageId(asset.id))}
              >
                <ImageIcon className="h-3.5 w-3.5" /> Choose from Media Library
              </Button>
            </CardContent>
          </Card>

          <SeoInspector
            title={title}
            slug={slug}
            excerpt={excerpt}
            contentHtml={contentHtml}
            seoTitle={seoTitle}
            metaDescription={metaDescription}
            focusKeyword={focusKeyword}
            featuredImage={selectedFeaturedAsset}
          />
        </div>
      </div>

      {/* Media Picker Modal */}
      <Modal
        open={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        title="Select Media Asset"
        description="Upload new optimized assets in Media Library or select an existing asset below."
        className="max-w-2xl"
      >
        {mediaAssets.length === 0 ? (
          <div className="py-6 text-center text-xs text-ink-muted">
            No media assets uploaded yet.{' '}
            <Link href="/admin/media" className="text-accent underline">
              Open Media Library
            </Link>{' '}
            to upload images.
          </div>
        ) : (
          <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {mediaAssets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  mediaSelectCallback?.(asset);
                  setMediaModalOpen(false);
                }}
                className="group overflow-hidden rounded-md border border-border bg-canvas text-left hover:border-accent"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.secureUrl || asset.url}
                  alt={asset.altText || asset.fileName}
                  className="aspect-video w-full object-cover"
                />
                <p className="truncate p-2 text-[11px] text-ink-muted group-hover:text-ink">
                  {asset.fileName}
                </p>
              </button>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
