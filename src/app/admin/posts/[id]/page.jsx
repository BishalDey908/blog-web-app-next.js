import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { PostEditorForm } from '@/components/admin/PostEditorForm';

export const dynamic = 'force-dynamic';

export default async function EditPostPage({ params }) {
  const { id } = await params;

  const [post, categories, authors, mediaAssets] = await Promise.all([
    prisma.post.findUnique({
      where: { id },
      include: {
        seo: true,
        tags: { include: { tag: true } },
        featuredImage: true,
      },
    }),
    prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    prisma.authorProfile.findMany({ orderBy: { displayName: 'asc' } }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' }, take: 40 }),
  ]);

  if (!post) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Edit Article</h1>
      <PostEditorForm
        initialPost={post}
        categories={categories}
        authors={authors}
        mediaAssets={mediaAssets}
      />
    </div>
  );
}
