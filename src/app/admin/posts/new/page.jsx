import prisma from '@/lib/prisma';
import { PostEditorForm } from '@/components/admin/PostEditorForm';

export const dynamic = 'force-dynamic';

export default async function NewPostPage() {
  const [categories, authors, mediaAssets] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    prisma.authorProfile.findMany({ orderBy: { displayName: 'asc' } }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' }, take: 40 }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Create New Article</h1>
      <PostEditorForm categories={categories} authors={authors} mediaAssets={mediaAssets} />
    </div>
  );
}
