'use client';

import { useEffect, useState } from 'react';
import { Save, Megaphone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export default function AdminAdsPage() {
  const [placements, setPlacements] = useState([]);
  const [newSlot, setNewSlot] = useState({
    slotKey: '',
    name: '',
    placementType: 'CUSTOM',
    adProvider: 'ADSENSE',
    adClientId: '',
    adSlotId: '',
    customSnippet: '',
    minHeightPx: 90,
    isActive: false,
  });
  const { toast } = useToast();

  const load = async () => {
    const res = await fetch('/api/admin/ads');
    if (res.ok) {
      const data = await res.json();
      setPlacements(data.placements || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updatePlacement = async (slot, patch) => {
    const res = await fetch('/api/admin/ads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: slot.id, ...patch }),
    });
    if (res.ok) {
      toast({ title: `Updated ${slot.name}`, variant: 'success' });
      load();
    } else {
      const data = await res.json();
      toast({ title: 'Update failed', description: data.error, variant: 'error' });
    }
  };

  const createPlacement = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/ads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSlot),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: 'Creation failed', description: data.error, variant: 'error' });
      return;
    }
    toast({ title: 'Ad placement saved', variant: 'success' });
    setNewSlot({
      slotKey: '',
      name: '',
      placementType: 'CUSTOM',
      adProvider: 'ADSENSE',
      adClientId: '',
      adSlotId: '',
      customSnippet: '',
      minHeightPx: 90,
      isActive: false,
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Advertisement &amp; Monetization Slots</h1>
        <p className="text-xs text-ink-muted">
          Configure AdSense units or sanitized custom sponsor placements without touching source code. Containers
          reserve height to protect Core Web Vitals (CLS).
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {placements.map((slot) => (
          <Card key={slot.id}>
            <CardHeader className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-accent" />
                <div>
                  <h2 className="text-sm font-semibold text-ink">{slot.name}</h2>
                  <p className="font-mono text-[11px] text-ink-faint">
                    key: {slot.slotKey} · {slot.placementType}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updatePlacement(slot, { isActive: !slot.isActive })}
              >
                <Badge variant={slot.isActive ? 'success' : 'neutral'}>
                  {slot.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </button>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {slot.notes && <p className="text-ink-muted">{slot.notes}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="AdSense Client ID"
                  defaultValue={slot.adClientId || ''}
                  placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                  onBlur={(e) => {
                    if (e.target.value !== (slot.adClientId || '')) {
                      updatePlacement(slot, { adClientId: e.target.value });
                    }
                  }}
                />
                <Input
                  label="AdSense Slot ID"
                  defaultValue={slot.adSlotId || ''}
                  placeholder="1234567890"
                  onBlur={(e) => {
                    if (e.target.value !== (slot.adSlotId || '')) {
                      updatePlacement(slot, { adSlotId: e.target.value });
                    }
                  }}
                />
              </div>
              <Textarea
                label="Custom Sponsor HTML Snippet (sanitized)"
                rows={2}
                defaultValue={slot.customSnippet || ''}
                placeholder='<a href="https://sponsor.example">Sponsored Security Audit Tool</a>'
                onBlur={(e) => {
                  if (e.target.value !== (slot.customSnippet || '')) {
                    updatePlacement(slot, { customSnippet: e.target.value });
                  }
                }}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">Add Custom Ad Placement</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={createPlacement} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Slot Key (snake_case)"
              required
              value={newSlot.slotKey}
              onChange={(e) => setNewSlot({ ...newSlot, slotKey: e.target.value })}
              placeholder="article_bottom"
            />
            <Input
              label="Display Name"
              required
              value={newSlot.name}
              onChange={(e) => setNewSlot({ ...newSlot, name: e.target.value })}
              placeholder="Article Bottom Sponsor"
            />
            <Select
              label="Placement Type"
              value={newSlot.placementType}
              onChange={(e) => setNewSlot({ ...newSlot, placementType: e.target.value })}
            >
              <option value="HEADER_BANNER">Header Banner</option>
              <option value="SIDEBAR">Sidebar</option>
              <option value="IN_ARTICLE">In-Article</option>
              <option value="FOOTER_BANNER">Footer Banner</option>
              <option value="CUSTOM">Custom</option>
            </Select>
            <Input
              label="Reserved Min Height (px)"
              type="number"
              value={newSlot.minHeightPx}
              onChange={(e) => setNewSlot({ ...newSlot, minHeightPx: Number(e.target.value) })}
            />
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit">
                <Save className="h-4 w-4" /> Create Placement Slot
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
