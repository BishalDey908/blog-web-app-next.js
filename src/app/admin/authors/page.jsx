'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { slugify } from '@/lib/utils';

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [slug, setSlug] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const { toast } = useToast();

  const load = async () => {
    const res = await fetch('/api/admin/authors');
    const data = await res.json();
    if (res.ok) setAuthors(data.authors || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/authors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName,
        slug: slug || slugify(displayName),
        headline,
        bio,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: 'Error', description: data.error, variant: 'error' });
      return;
    }
    toast({ title: 'Author profile added', variant: 'success' });
    setDisplayName('');
    setSlug('');
    setHeadline('');
    setBio('');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Authors &amp; Researchers</h1>
        <p className="text-xs text-ink-muted">Manage contributor profiles displayed on articles and Person schema.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">New Author Profile</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Display Name"
                required
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
              />
              <Input label="Profile Slug" required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
              <Input label="Headline / Role" value={headline} onChange={(e) => setHeadline(e.target.value)} />
              <Textarea label="Bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" /> Create Author
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3 lg:col-span-8">
          {authors.map((a) => (
            <Card key={a.id}>
              <CardContent className="flex items-start justify-between gap-4 p-5">
                <div>
                  <h3 className="text-sm font-bold text-ink">{a.displayName}</h3>
                  {a.headline && <p className="text-xs text-accent">{a.headline}</p>}
                  {a.bio && <p className="mt-1.5 text-xs text-ink-muted">{a.bio}</p>}
                  <p className="mt-2 font-mono text-[11px] text-ink-faint">
                    /author/{a.slug} · {a._count?.posts ?? 0} articles
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
