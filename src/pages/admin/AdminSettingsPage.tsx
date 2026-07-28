import { useState, useEffect } from 'react';
import { Settings, Save, Shield, Users, Zap, Globe, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';
import type { AppSettings } from '../../types';
import toast from 'react-hot-toast';

export const AdminSettingsPage = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<AppSettings[]>('/settings').then((res) => {
      if (res.data[0]) setSettings(res.data[0]);
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await api.patch(`/settings/${settings.id}`, settings);
      toast.success('Settings saved successfully!');
    } catch { toast.error('Failed to save settings'); }
    finally { setSaving(false); }
  };

  const update = (key: keyof AppSettings, value: unknown) => {
    setSettings((prev) => prev ? { ...prev, [key]: value } : prev);
  };

  if (loading) return (
    <div className="space-y-4 animate-fade-in">
      {[1,2,3].map((i) => <div key={i} className="skeleton h-32 rounded-xl" />)}
    </div>
  );

  if (!settings) return (
    <div className="text-center py-20 text-muted-foreground">No settings found</div>
  );

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">System Settings</h1>
          <p className="text-muted-foreground">Configure global platform settings</p>
        </div>
        <Button onClick={handleSave} isLoading={saving}>
          <Save className="h-4 w-4" />
          Save All Changes
        </Button>
      </div>

      {/* General */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-brand-500" />
            <CardTitle>General</CardTitle>
          </div>
          <CardDescription>Basic platform information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Site Name</label>
            <input value={settings.siteName} onChange={(e) => update('siteName', e.target.value)}
              className="input-field" placeholder="AI Code Generator" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Site Description</label>
            <input value={settings.siteDescription} onChange={(e) => update('siteDescription', e.target.value)}
              className="input-field" placeholder="Generate production-ready applications with AI" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Default Theme</label>
              <select value={settings.defaultTheme} onChange={(e) => update('defaultTheme', e.target.value)}
                className="input-field">
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Limits */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-500" />
            <CardTitle>User Limits</CardTitle>
          </div>
          <CardDescription>Configure per-user restrictions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Max Projects per User</label>
              <input type="number" value={settings.maxProjects}
                onChange={(e) => update('maxProjects', parseInt(e.target.value))}
                min={1} max={500} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Max File Size (bytes)</label>
              <input type="number" value={settings.maxFileSize}
                onChange={(e) => update('maxFileSize', parseInt(e.target.value))}
                className="input-field" />
              <p className="text-xs text-muted-foreground mt-1">
                Currently: {((settings.maxFileSize ?? 0) / 1024 / 1024).toFixed(0)} MB
              </p>
            </div>
          </div>

          {/* Registration Toggle */}
          <div className="flex items-center justify-between p-4 rounded-lg border border-border">
            <div>
              <p className="font-medium text-sm text-foreground">Allow New Registrations</p>
              <p className="text-xs text-muted-foreground">When disabled, new users cannot create accounts</p>
            </div>
            <button
              onClick={() => update('allowRegistration', !settings.allowRegistration)}
              className={`relative h-6 w-11 rounded-full transition-colors ${settings.allowRegistration ? 'bg-primary' : 'bg-muted'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${settings.allowRegistration ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* AI Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            <CardTitle>AI Configuration</CardTitle>
          </div>
          <CardDescription>Control AI generation settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">AI Model</label>
              <select value={settings.aiModel} onChange={(e) => update('aiModel', e.target.value)}
                className="input-field">
                {['gpt-4o','gpt-4','gpt-3.5-turbo','claude-3-5-sonnet','claude-3-opus'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Max Tokens per Request</label>
              <input type="number" value={settings.maxTokensPerRequest}
                onChange={(e) => update('maxTokensPerRequest', parseInt(e.target.value))}
                min={1000} max={32000} step={1000} className="input-field" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Mode */}
      <Card className="border-destructive/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
          </div>
          <CardDescription>Affects all platform users immediately</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/30 bg-destructive/5">
            <div>
              <p className="font-medium text-sm text-foreground">Maintenance Mode</p>
              <p className="text-xs text-muted-foreground">
                When enabled, only admins can access the platform
              </p>
            </div>
            <button
              onClick={() => update('maintenanceMode', !settings.maintenanceMode)}
              className={`relative h-6 w-11 rounded-full transition-colors ${settings.maintenanceMode ? 'bg-destructive' : 'bg-muted'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${settings.maintenanceMode ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {settings.maintenanceMode && (
            <div className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
              <p className="text-xs text-destructive font-medium">⚠️ Maintenance mode is ON — regular users cannot access the platform</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={saving} size="lg">
          <Save className="h-4 w-4" />
          Save All Changes
        </Button>
      </div>
    </div>
  );
};
