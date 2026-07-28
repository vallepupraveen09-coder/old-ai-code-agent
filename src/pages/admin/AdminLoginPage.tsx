import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Shield, Lock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import type { LoginCredentials } from '../../types';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { ROUTES } from '../../constants';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const setAdmin = useAuthStore((state) => state.setAdmin);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>();

  const onSubmit = async (data: LoginCredentials) => {
    setIsLoading(true);
    const loadingToast = toast.loading('Verifying admin credentials...');

    try {
      // Map email field to identifier for auth service
      const credentials = {
        ...data,
        identifier: data.email,
        rememberMe: data.remember,
      };
      const admin = await authService.loginAdmin(credentials);
      setAdmin(admin);
      toast.success('Admin login successful!', { id: loadingToast });
      navigate(ROUTES.ADMIN_DASHBOARD);
    } catch (error) {
      toast.error((error as Error).message, { id: loadingToast });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent">
              Admin Portal
            </h1>
          </div>
          <p className="text-muted-foreground">
            Secure admin access only
          </p>
        </div>

        {/* Admin Login Card */}
        <Card className="glass-card animate-scale-in border-red-500/20">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Lock className="h-5 w-5 text-red-500" />
              <CardTitle className="text-red-500">Administrator Login</CardTitle>
            </div>
            <CardDescription>
              Enter your admin credentials to access the dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Security Notice */}
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-xs text-red-500 flex items-center gap-2">
                <Shield className="h-3 w-3" />
                This area is restricted to authorized administrators only
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Username or Email */}
              <Input
                label="Admin Username or Email"
                placeholder="admin"
                autoComplete="username"
                error={errors.email?.message}
                {...register('email', {
                  required: 'Username or email is required',
                })}
              />

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={`input-field pr-10 ${
                      errors.password ? 'border-destructive' : ''
                    }`}
                    {...register('password', {
                      required: 'Password is required',
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-sm text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                size="lg"
                isLoading={isLoading}
              >
                <Shield className="h-4 w-4" />
                Access Admin Portal
              </Button>

              {/* Demo Credentials */}
              <div className="p-3 rounded-lg bg-muted/50 border border-border">
                <p className="text-xs font-medium text-foreground mb-2">Demo Credentials:</p>
                <div className="space-y-1 text-xs text-muted-foreground font-mono">
                  <p>Username: <span className="text-foreground">admin</span></p>
                  <p>Password: <span className="text-foreground">admin123</span></p>
                </div>
              </div>

              {/* Back to Login Link */}
              <div className="pt-4 border-t border-border text-center">
                <Link
                  to={ROUTES.LOGIN}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back to User Login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Security Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            <Lock className="h-3 w-3 inline mr-1" />
            All admin activities are logged and monitored
          </p>
        </div>
      </div>
    </div>
  );
};
