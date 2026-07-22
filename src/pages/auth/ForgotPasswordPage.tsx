import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Sparkles, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ROUTES } from '../../constants';
import { validateEmail } from '../../lib/utils';
import toast from 'react-hot-toast';

export const ForgotPasswordPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();

  const onSubmit = async (_data: { email: string }) => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((res) => setTimeout(res, 1500));
    setIsLoading(false);
    setSubmitted(true);
    toast.success('Reset link sent! Check your email.');
  };

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">AI Code Generator</h1>
          </div>
        </div>

        <Card className="glass-card animate-scale-in">
          <CardHeader>
            <CardTitle>Forgot Password</CardTitle>
            <CardDescription>
              Enter your email address and we'll send you a link to reset your password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="text-center py-6">
                <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-emerald-500" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Check your email!</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  We've sent a password reset link to your email address. The link will expire in 1 hour.
                </p>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Login
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="john@example.com"
                  error={errors.email?.message}
                  {...register('email', {
                    required: 'Email is required',
                    validate: (v) => validateEmail(v) || 'Invalid email address',
                  })}
                />

                <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                  <Mail className="h-4 w-4" />
                  Send Reset Link
                </Button>

                <Link to={ROUTES.LOGIN} className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Login
                </Link>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
