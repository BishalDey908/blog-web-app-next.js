'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export default function AdminTagsPage() {
  const [tags, setTags] = useState([]);
  const [name, setName] = useState('');
  const { toast } = useToast();

  const load = async () => {
    const res = await fetch('/api/admin/tags');
    const data = await res.json();
    if (res.ok) setTags(data.tags || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      toast({ title: 'Tag saved', variant: 'success' });
      setName('');
      load();
    } else {
      const data = await res.json();
      toast({ title: 'Error', description: data.error, variant: 'error' });
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/admin/tags?id=${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Tag Management</h1>
        <p className="text-xs text-ink-muted">Fine-grained technical tags for related articles and search.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">Create Tag</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex max-w-md gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., kerberoasting"
              required
              className="flex-1"
            />
            <Button type="submit">
              <Plus className="h-4 w-4" /> Add Tag
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tags.map((tag) => (
          <div
            key={tag.id}
            className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 text-xs"
          >
            <div>
              <p className="font-mono font-medium text-ink">#{tag.name}</p>
              <p className="text-[11px] text-ink-faint">{tag._count?.posts ?? 0} posts</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(tag.id)}
              className="rounded p-1 text-ink-faint hover:text-status-danger"
              aria-label={`Delete tag ${tag.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
