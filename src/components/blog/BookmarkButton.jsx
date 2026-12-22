'use client';

import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

export function BookmarkButton({ postId, initialCount = 0 }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let active = true;
    fetch('/api/bookmarks')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.bookmarks) return;
        setBookmarked(data.bookmarks.some((b) => b.id === postId));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [postId]);

  const toggle = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Could not update bookmark', description: data.error, variant: 'error' });
        return;
      }
      setBookmarked(data.bookmarked);
      setCount((c) => Math.max(0, c + (data.bookmarked ? 1 : -1)));
      toast({
        title: data.bookmarked ? 'Saved to reading list' : 'Removed from reading list',
        variant: 'success',
      });
    } catch {
      toast({ title: 'Network error', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={bookmarked ? 'secondary' : 'outline'}
      size="sm"
      disabled={loading}
      onClick={toggle}
      aria-pressed={bookmarked}
    >
      <Bookmark className={cn('h-3.5 w-3.5', bookmarked && 'fill-accent text-accent')} aria-hidden="true" />
      <span>{bookmarked ? 'Saved' : 'Save'}</span>
      <span className="font-mono text-[11px] text-ink-faint">({count})</span>
    </Button>
  );
}
