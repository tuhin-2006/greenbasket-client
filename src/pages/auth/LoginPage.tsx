import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button, Input } from '@/components/ui';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { getRoleDashboardPath, useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [showPassword, setShowPassword] = useState(false);

  const intendedFrom = (location.state as { from?: string } | null)?.from;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await authService.login(values);
      setAuth(result.user, result.accessToken ?? null, result.refreshToken ?? null);
      notify.success('Welcome back!', `Signed in as ${result.user.name}.`);
      const destination = intendedFrom || getRoleDashboardPath(result.user.role);
      navigate(destination, { replace: true });
    } catch (error) {
      notify.error('Sign in failed', getApiErrorMessage(error));
    }
  };

  return (
    <div className="rounded-[var(--radius-xl)] border border-border-subtle bg-white p-7 shadow-[var(--shadow-card)] sm:p-9">
      <div className="text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-deep-green sm:text-3xl">
          Sign In
        </h1>
        <p className="mt-1.5 text-sm text-muted-ink">
          Welcome back to GreenBasket. Sign in to continue shopping.
        </p>
      </div>

      {intendedFrom && (
        <div className="mt-5 rounded-[var(--radius-md)] border border-forest-100 bg-forest-50 px-3.5 py-2.5 text-xs font-medium text-deep-green">
          Please sign in to view that page — we&apos;ll take you right back after login.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          autoComplete="current-password"
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="hover:text-ink cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-forest hover:text-deep-green hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Sign In
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-ink">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>or continue with</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <GoogleSignInButton mode="signin" redirectTo={intendedFrom} />

      <p className="mt-6 text-center text-sm text-muted-ink">
        New to GreenBasket?{' '}
        <Link
          to="/register"
          className="font-semibold text-forest hover:text-deep-green hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
