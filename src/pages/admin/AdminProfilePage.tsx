import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Camera, Save, Lock, Trash2, Shield,
  Mail, Phone, User, Key, CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { getInitials, formatDate, hashPassword } from '../../lib/utils';
import { LOCAL_STORAGE_KEYS } from '../../constants';
import toast from 'react-hot-toast';
import type { Admin } from '../../types';

interface AdminProfileForm {
  fullName: string;
  username: string;
  email: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const AdminProfilePage = () => {
  const { admin, setAdmin } = useAuthStore();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    localStorage.getItem('acg_admin_avatar') || admin?.avatar || null
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('acg_admin_avatar');
    if (stored) setAvatarPreview(stored);
  }, []);

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<AdminProfileForm>({
    defaultValues: {
      fullName: admin?.fullName || '',
      username: admin?.username || '',
      email: admin?.email || '',
    },
  });

  const {
    register: regPassword,
    handleSubmit: handlePasswordSubmit,
    watch,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordForm>();

  const newPassword = watch('newPassword', '');

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Please select a valid image file'); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setAvatarPreview(base64);
      localStorage.setItem('acg_admin_avatar', base64);
      if (admin) setAdmin({ ...admin, avatar: base64 });
      toast.success('Profile picture updated!');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    localStorage.removeItem('acg_admin_avatar');
    if (admin) setAdmin({ ...admin, avatar: undefined });
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast.success('Profile picture removed');
  };

  const onSaveProfile = async (data: AdminProfileForm) => {
    if (!admin) return;
    setSavingProfile(true);
    try {
      const updated = await api.patch<Admin>(`/admins/${admin.id}`, {
        fullName: data.fullName,
        username: data.username,
        email: data.email,
      });
      const updatedAdmin = {
        ...updated.data,
        avatar: avatarPreview || undefined,
      };
      setAdmin(updatedAdmin);
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_ADMIN, JSON.stringify(updatedAdmin));
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    if (!admin) return;
    setSavingPassword(true);
    try {
      // Verify current password
      const res = await api.get<Admin>(`/admins/${admin.id}`);
      const stored = res.data.password;
      if (stored !== data.currentPassword && hashPassword(data.currentPassword) !== stored) {
        toast.error('Current password is incorrect');
        return;
      }
      await api.patch(`/admins/${admin.id}`, {
        password: data.newPassword, // store plain for demo
      });
      resetPassword();
      toast.success('Password changed successfully!');
    } catch {
      toast.error('Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">Admin Profile</h1>
        <p className="text-muted-foreground">Manage your administrator account</p>
      </div>

      {/* Avatar + Info Banner */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative group flex-shrink-0">
              <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-red-500/30 bg-gradient-to-br from-red-500/20 to-red-700/20 flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Admin avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-red-400">
                    {getInitials(admin?.fullName || 'Admin')}
                  </span>
                )}
              </div>
              {/* Hover overlay */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="h-6 w-6 text-white" />
              </button>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleAvatarChange}
              />
              {/* Online indicator */}
              <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-emerald-500 border-2 border-card" />
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                <h2 className="text-xl font-bold text-foreground">{admin?.fullName}</h2>
                <span className="badge badge-danger text-xs flex items-center gap-1">
                  <Shield className="h-3 w-3" />{admin?.role || 'admin'}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">@{admin?.username}</p>
              <p className="text-muted-foreground text-sm">{admin?.email}</p>
              <div className="flex items-center gap-3 mt-3 justify-center sm:justify-start">
                <span className="text-xs text-muted-foreground">
                  Joined {admin?.joinedAt ? formatDate(admin.joinedAt) : 'N/A'}
                </span>
                <span className="badge badge-success text-xs flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> Active
                </span>
              </div>
            </div>

            {/* Avatar actions */}
            <div className="flex flex-col gap-2 flex-shrink-0">
              <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Camera className="h-4 w-4" />
                Change Photo
              </Button>
              {avatarPreview && (
                <Button size="sm" variant="ghost" onClick={handleRemoveAvatar}
                  className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-red-500" />
            <CardTitle>Personal Information</CardTitle>
          </div>
          <CardDescription>Update your admin account details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                placeholder="Super Admin"
                error={profileErrors.fullName?.message}
                {...regProfile('fullName', { required: 'Full name is required' })}
              />
              <Input
                label="Username"
                placeholder="admin"
                error={profileErrors.username?.message}
                {...regProfile('username', { required: 'Username is required' })}
              />
            </div>
            <div className="relative">
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@example.com"
                error={profileErrors.email?.message}
                {...regProfile('email', { required: 'Email is required' })}
              />
              <Mail className="absolute right-3 top-9 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
            <div className="flex justify-end">
              <Button type="submit" isLoading={savingProfile}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-red-500" />
            <CardTitle>Change Password</CardTitle>
          </div>
          <CardDescription>Update your admin password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4 max-w-md">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.currentPassword?.message}
              {...regPassword('currentPassword', { required: 'Current password is required' })}
            />
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.newPassword?.message}
              {...regPassword('newPassword', {
                required: 'New password is required',
                minLength: { value: 6, message: 'At least 6 characters required' },
              })}
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.confirmPassword?.message}
              {...regPassword('confirmPassword', {
                required: 'Please confirm your password',
                validate: (v) => v === newPassword || 'Passwords do not match',
              })}
            />
            <Button type="submit" isLoading={savingPassword}>
              <Key className="h-4 w-4" />
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Permissions */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-500" />
            <CardTitle>Permissions</CardTitle>
          </div>
          <CardDescription>Your admin access rights</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {(admin?.permissions || ['read','write','delete','manage_users','manage_settings','view_analytics']).map((perm) => (
              <div key={perm} className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                <span className="text-xs font-medium text-foreground capitalize">
                  {perm.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Read-only admin account details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Account ID', value: admin?.id },
              { label: 'Role', value: admin?.role },
              { label: 'Joined Date', value: admin?.joinedAt ? formatDate(admin.joinedAt) : 'N/A' },
              { label: 'Last Login', value: admin?.lastLoginAt ? formatDate(admin.lastLoginAt) : 'N/A' },
              { label: 'Status', value: admin?.isActive ? 'Active' : 'Inactive' },
              { label: 'Permissions', value: `${admin?.permissions?.length || 0} granted` },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg bg-muted/30 border border-border">
                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                <p className="text-sm font-medium text-foreground capitalize">{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
