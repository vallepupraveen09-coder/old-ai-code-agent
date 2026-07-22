import { useState } from 'react';
import { Sun, Moon, Monitor, Bell, BellOff, Shield, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useThemeStore } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants';

export const SettingsPage = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useThemeStore();
  const { user, setUser, logout } = useAuthStore();
  const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true);
  const [emailNotifications, setEmailNotifications] = useState(user?.preferences?.emailNotifications ?? true);
  const [saving, setSaving] = useState(false);

  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const;

  const handleSavePreferences = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const updated = await authService.updateProfile(user.id, {
        preferences: { ...user.preferences, notifications, emailNotifications, theme },
      });
      setUser(updated);
      toast.success('Preferences saved!');
    } catch {
      toast.error('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure? This will permanently delete your account and all your data. This cannot be undone.'
    );
    if (!confirmed) return;
    const doubleConfirm = window.confirm('Final confirmation: delete your account?');
    if (!doubleConfirm) return;

    try {
      if (user) await api.delete(`/users/${user.id}`);
      await logout();
      navigate(ROUTES.LOGIN);
      toast.success('Account deleted successfully');
    } catch {
      toast.error('Failed to delete account');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">Settings</h1>
        <p className="text-muted-foreground">Configure your application preferences</p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how AI Code Generator looks on your device</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-foreground mb-3">Theme</p>
            <div className="grid grid-cols-3 gap-3">
              {themeOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    theme === opt.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-border/80 hover:bg-accent'
                  }`}
                >
                  <opt.icon className={`h-6 w-6 ${theme === opt.value ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className={`text-sm font-medium ${theme === opt.value ? 'text-primary' : 'text-foreground'}`}>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage how you receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              label: 'In-App Notifications',
              description: 'Receive notifications inside the application',
              icon: notifications ? Bell : BellOff,
              value: notifications,
              onChange: setNotifications,
            },
            {
              label: 'Email Notifications',
              description: 'Receive notifications via email',
              icon: notifications ? Bell : BellOff,
              value: emailNotifications,
              onChange: setEmailNotifications,
            },
          ].map((setting) => (
            <div key={setting.label} className="flex items-center justify-between p-4 rounded-lg border border-border">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <setting.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">{setting.label}</p>
                  <p className="text-xs text-muted-foreground">{setting.description}</p>
                </div>
              </div>
              <button
                onClick={() => setting.onChange(!setting.value)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  setting.value ? 'bg-primary' : 'bg-muted'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    setting.value ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          ))}

          <div className="flex justify-end">
            <Button onClick={handleSavePreferences} isLoading={saving}>
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Security</CardTitle>
          </div>
          <CardDescription>Manage your account security settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: 'Change Password', description: 'Update your account password', action: () => navigate(ROUTES.PROFILE) },
            { label: 'Active Sessions', description: 'View and manage your active login sessions', action: () => toast('Coming soon!') },
            { label: 'Two-Factor Auth', description: 'Add an extra layer of security', action: () => toast('Coming soon!') },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between p-4 rounded-lg border border-border">
              <div>
                <p className="font-medium text-sm text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
              <Button size="sm" variant="outline" onClick={item.action}>
                Manage
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
          </div>
          <CardDescription>Irreversible and destructive actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-foreground text-sm">Delete Account</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
              </div>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleDeleteAccount}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
