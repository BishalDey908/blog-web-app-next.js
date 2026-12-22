'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    siteName: 'ZeroTrace',
    tagline: '',
    description: '',
    contactEmail: '',
    adsenseClientId: '',
    gaMeasurementId: '',
    analyticsRetentionDays: 180,
    commentsRequireApproval: true,
    robotsExtraRules: '',
    socialLinksJson: { github: '', x: '', linkedin: '' },
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          setForm({
            ...data.settings,
            adsenseClientId: data.settings.adsenseClientId || '',
            gaMeasurementId: data.settings.gaMeasurementId || '',
            robotsExtraRules: data.settings.robotsExtraRules || '',
            socialLinksJson: data.settings.socialLinksJson || { github: '', x: '', linkedin: '' },
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Save failed', description: data.error, variant: 'error' });
      } else {
        toast({ title: 'Publication settings saved', variant: 'success' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Publication Settings</h1>
        <p className="text-xs text-ink-muted">Configure branding, privacy retention, moderation defaults, and crawlers.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Brand &amp; Identity</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Publication Name"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            />
            <Input
              label="Editorial Tagline"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
            <Textarea
              label="Site Meta Description"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Input
              label="Contact Email"
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Privacy, Moderation &amp; Integrations</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Analytics Retention (Days)"
                type="number"
                min={7}
                max={3650}
                value={form.analyticsRetentionDays}
                onChange={(e) => setForm({ ...form, analyticsRetentionDays: Number(e.target.value) })}
              />
              <Input
                label="Google AdSense Client ID (optional)"
                value={form.adsenseClientId}
                onChange={(e) => setForm({ ...form, adsenseClientId: e.target.value })}
                placeholder="ca-pub-xxxxxxxxxxxxxxxx"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={form.commentsRequireApproval}
                onChange={(e) => setForm({ ...form, commentsRequireApproval: e.target.checked })}
              />
              <span>Require manual editorial approval before publishing reader comments</span>
            </label>

            <Textarea
              label="Extra robots.txt Directives"
              rows={3}
              value={form.robotsExtraRules}
              onChange={(e) => setForm({ ...form, robotsExtraRules: e.target.value })}
              placeholder="Disallow: /private-drafts/"
            />
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  );
}
