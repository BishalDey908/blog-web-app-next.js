'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { slugify } from '@/lib/utils';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const { toast } = useToast();

  const load = async () => {
    const res = await fetch('/api/admin/categories');
    const data = await res.json();
    if (res.ok) setCategories(data.categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        slug: slug || slugify(name),
        description,
        sortOrder: Number(sortOrder) || 0,
        isVisible: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: 'Error', description: data.error, variant: 'error' });
      return;
    }
    toast({ title: 'Category created', variant: 'success' });
    setName('');
    setSlug('');
    setDescription('');
    load();
  };

  const toggleVisibility = async (cat) => {
    const res = await fetch('/api/admin/categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isVisible: !cat.isVisible,
      }),
    });
    if (res.ok) load();
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: 'Cannot delete', description: data.error, variant: 'error' });
      return;
    }
    toast({ title: 'Category deleted', variant: 'success' });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Category Management</h1>
        <p className="text-xs text-ink-muted">Organize cybersecurity topics, visibility, and sort order.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Add Category</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Category Name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="Cloud Security"
              />
              <Input
                label="URL Slug"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
              />
              <Textarea
                label="Description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <Input
                label="Sort Order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" /> Create Category
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="overflow-hidden lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-subtle/50 font-mono text-[11px] uppercase text-ink-faint">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Articles</th>
                  <th className="px-4 py-3">Visible</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="px-4 py-3 font-medium text-ink">{cat.name}</td>
                    <td className="px-4 py-3 font-mono text-ink-faint">/{cat.slug}</td>
                    <td className="px-4 py-3 font-mono">{cat._count?.posts ?? 0}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => toggleVisibility(cat)}>
                        <Badge variant={cat.isVisible ? 'success' : 'neutral'}>
                          {cat.isVisible ? 'Visible' : 'Hidden'}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.id)}
                        className="rounded p-1 text-ink-faint hover:text-status-danger"
                        title="Delete category"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
