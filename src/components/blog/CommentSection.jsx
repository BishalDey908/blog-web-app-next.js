'use client';

import { useState } from 'react';
import { Reply } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';

export function CommentSection({ postId, allowComments = true, initialComments = [] }) {
  const [comments, setComments] = useState(initialComments);
  const [replyTo, setReplyTo] = useState(null);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          parentId: replyTo?.id || null,
          authorName,
          authorEmail,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Could not post comment', description: data.error, variant: 'error' });
        return;
      }

      toast({ title: 'Comment received', description: data.message, variant: 'success' });
      if (data.comment?.status === 'APPROVED') {
        if (replyTo?.id) {
          setComments((prev) =>
            prev.map((c) =>
              c.id === replyTo.id ? { ...c, replies: [...(c.replies || []), data.comment] } : c
            )
          );
        } else {
          setComments((prev) => [{ ...data.comment, replies: [] }, ...prev]);
        }
      }
      setContent('');
      setReplyTo(null);
    } catch {
      toast({ title: 'Network error', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="glass-panel mt-12 rounded-xl p-6 sm:p-8"
    >
      <h2 id="comments-heading" className="text-lg font-bold tracking-tight text-ink">
        {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
      </h2>

      {comments.length > 0 ? (
        <div className="mt-6 space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-subtle text-xs font-semibold text-accent-ink">
                {comment.authorName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{comment.authorName}</span>
                  <time className="text-xs text-ink-faint">{formatDate(comment.createdAt)}</time>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
                  {comment.content}
                </p>
                {allowComments && (
                  <button
                    type="button"
                    onClick={() => setReplyTo(comment)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-ink-faint hover:text-accent"
                  >
                    <Reply className="h-3 w-3" aria-hidden="true" />
                    Reply
                  </button>
                )}

                {Array.isArray(comment.replies) && comment.replies.length > 0 && (
                  <div className="mt-4 space-y-4 border-l border-border pl-4">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-subtle text-[10px] font-semibold text-accent-ink">
                          {reply.authorName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-ink">{reply.authorName}</span>
                            <time className="text-[11px] text-ink-faint">{formatDate(reply.createdAt)}</time>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-ink-muted">
                            {reply.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">No comments yet. Be the first to share your thoughts.</p>
      )}

      <div className="mt-8 border-t border-border pt-6">
        <h3 className="text-base font-bold text-ink">Leave a Comment</h3>
        {allowComments ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {replyTo && (
              <div className="flex items-center justify-between rounded-md bg-subtle px-3 py-2 text-xs text-accent-ink">
                <span>Replying to {replyTo.authorName}</span>
                <button type="button" onClick={() => setReplyTo(null)} className="underline">
                  Cancel reply
                </button>
              </div>
            )}
            <Textarea
              aria-label="Write your comment"
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your comment..."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                aria-label="Your Name"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your Name"
              />
              <Input
                aria-label="Your Email"
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="Your Email"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Post Comment'}
              </Button>
              <span className="text-[11px] text-ink-faint">Moderated before public display.</span>
            </div>
          </form>
        ) : (
          <p className="mt-2 text-xs text-ink-muted">Comments are closed for this article.</p>
        )}
      </div>
    </section>
  );
}
