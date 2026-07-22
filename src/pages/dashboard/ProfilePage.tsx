import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Save, Lock, Trash2, User, Mail, Phone, Building2, Globe, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';
import { getInitials, formatDate } from '../../lib/utils';
import toast from 'react-hot-toast';

interface ProfileFormData {
  fullName: string;
  username: string;
  email: string;
  mobile: string;
  companyName: string;
  bio: string;
  website: string;
  location: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const ProfilePage = () => {
  const { user, setUser } = useAuthStore();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatar || null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync avatar preview if user object changes (e.g. after login)
  useEffect(() => {
    if (user?.avatar) setAvatarPreview(user.avatar);
  }, [user?.avatar]);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    defaultValues: {
      fullName: user?.fullName || '',
      username: user?.username || '',
      email: user?.email || '',
      mobile: user?.mobile || '',
      companyName: user?.companyName || '',
      bio: user?.bio || '',
      website: user?.website || '',
      location: user?.location || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>();

  const newPassword = watch('newPassword', '');

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setAvatarPreview(base64);
      // Persist avatar immediately to localStorage & update global store
      localStorage.setItem('acg_user_avatar', base64);
      if (user) setUser({ ...user, avatar: base64 });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    localStorage.removeItem('acg_user_avatar');
    if (user) setUser({ ...user, avatar: undefined });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSaveProfile = async (data: ProfileFormData) => {
    if (!user) return;
    setSavingProfile(true);
    try {
      const updated = await authService.updateProfile(user.id, {
        ...data,
        avatar: avatarPreview || undefined,
      });
      setUser(updated);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (data: PasswordFormData) => {
    if (!user) return;
    setSavingPassword(true);
    try {
      await authService.changePassword(user.id, data.currentPassword, data.newPassword);
      resetPassword();
      toast.success('Password changed successfully!');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">Profile Settings</h1>
        <p className="text-muted-foreground">Manage your account information and preferences</p>
      </div>

      {/* Avatar + Basic Info Banner */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <div className="relative group">
              <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-border bg-muted flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-muted-foreground">
                    {getInitials(user?.fullName || 'User')}
                  </span>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="h-5 w-5 text-white" />
              </button>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            {/* Info */}
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{user?.fullName}</h2>
              <p className="text-muted-foreground">@{user?.username}</p>
              <p className="text-sm text-muted-foreground mt-1">{user?.email}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className="badge badge-default capitalize">{user?.role}</span>
                <span className="text-xs text-muted-foreground">
                  Joined {user?.joinedAt ? formatDate(user.joinedAt) : 'N/A'}
                </span>
              </div>
            </div>

            {/* Avatar Actions */}
            <div className="flex flex-col gap-2">
              <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Camera className="h-4 w-4" />
                Change Photo
              </Button>
              {avatarPreview && (
                <Button size="sm" variant="ghost" onClick={handleRemoveAvatar}>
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
            <User className="h-5 w-5 text-primary" />
            <CardTitle>Personal Information</CardTitle>
          </div>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                error={profileErrors.fullName?.message}
                {...registerProfile('fullName', { required: 'Full name is required' })}
              />
              <Input
                label="Username"
                placeholder="johndoe"
                error={profileErrors.username?.message}
                {...registerProfile('username', { required: 'Username is required' })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="john@example.com"
                  error={profileErrors.email?.message}
                  {...registerProfile('email', { required: 'Email is required' })}
                />
                <Mail className="absolute right-3 top-9 h-4 w-4 text-muted-foreground" />
              </div>
              <div className="relative">
                <Input
                  label="Mobile Number"
                  placeholder="+1-555-0101"
                  error={profileErrors.mobile?.message}
                  {...registerProfile('mobile')}
                />
                <Phone className="absolute right-3 top-9 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Input
                  label="Company Name"
                  placeholder="TechCorp Inc."
                  {...registerProfile('companyName')}
                />
                <Building2 className="absolute right-3 top-9 h-4 w-4 text-muted-foreground" />
              </div>
              <div className="relative">
                <Input
                  label="Location"
                  placeholder="San Francisco, CA"
                  {...registerProfile('location')}
                />
                <MapPin className="absolute right-3 top-9 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="relative">
              <Input
                label="Website"
                placeholder="https://yourwebsite.com"
                {...registerProfile('website')}
              />
              <Globe className="absolute right-3 top-9 h-4 w-4 text-muted-foreground" />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Bio</label>
              <textarea
                placeholder="Tell us a bit about yourself..."
                className="input-field min-h-[100px] resize-none"
                {...registerProfile('bio')}
              />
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
            <Lock className="h-5 w-5 text-primary" />
            <CardTitle>Change Password</CardTitle>
          </div>
          <CardDescription>Update your password to keep your account secure</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4 max-w-md">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.currentPassword?.message}
              {...registerPassword('currentPassword', { required: 'Current password is required' })}
            />
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.newPassword?.message}
              {...registerPassword('newPassword', {
                required: 'New password is required',
                minLength: { value: 8, message: 'At least 8 characters required' },
              })}
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.confirmPassword?.message}
              {...registerPassword('confirmPassword', {
                required: 'Please confirm your password',
                validate: (v) => v === newPassword || 'Passwords do not match',
              })}
            />
            <Button type="submit" isLoading={savingPassword}>
              <Lock className="h-4 w-4" />
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Read-only details about your account</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Account ID', value: user?.id },
              { label: 'Joined Date', value: user?.joinedAt ? formatDate(user.joinedAt) : 'N/A' },
              { label: 'Last Login', value: user?.lastLoginAt ? formatDate(user.lastLoginAt) : 'N/A' },
              { label: 'Account Status', value: user?.isActive ? 'Active' : 'Inactive' },
              { label: 'Role', value: user?.role },
              { label: 'Theme', value: user?.preferences?.theme || 'dark' },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg bg-muted/30">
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
