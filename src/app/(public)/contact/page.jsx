'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Message failed', description: data.error, variant: 'error' });
      } else {
        setSent(true);
        setForm({ name: '', email: '', subject: '', message: '' });
        toast({ title: 'Message sent', description: data.message, variant: 'success' });
      }
    } catch {
      toast({ title: 'Network error', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Contact Editorial Desk</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Submit technical corrections, security disclosure inquiries, or partnership proposals.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          {sent ? (
            <div className="py-6 text-center">
              <p className="text-base font-semibold text-ink">Thank you for reaching out.</p>
              <p className="mt-1 text-xs text-ink-muted">Your message has been logged for editorial review.</p>
              <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Your Name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jordan Vance"
                />
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="jordan@organization.org"
                />
              </div>
              <Input
                label="Subject"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Vulnerability research inquiry / Technical correction"
              />
              <Textarea
                label="Message"
                required
                rows={6}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Include relevant URLs, advisories, or context..."
              />
              <Button type="submit" disabled={submitting}>
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
