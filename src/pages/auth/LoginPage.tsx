import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { getRoleDashboardPath, useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.22 7.22 0 0 1 0-4.6V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1c.94-2.84 3.59-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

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
      setAuth(result.user, result.accessToken ?? null);
      notify.success('Welcome back!', `Signed in as ${result.user.name}.`);
      const destination = intendedFrom || getRoleDashboardPath(result.user.role);
      navigate(destination, { replace: true });
    } catch (error) {
      notify.error('Sign in failed', getApiErrorMessage(error));
    }
  };

  const handleGoogleClick = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'your_google_oauth_client_id') {
      notify.info(
        'Google OAuth not configured yet',
        'Set VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID in your .env files after creating credentials in Google Cloud Console.',
      );
      return;
    }
    notify.info('Google Sign-In', 'Use the Google Identity prompt to authenticate.');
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

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        leftIcon={<GoogleIcon />}
        onClick={handleGoogleClick}
      >
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-muted-ink">
        New to GreenBasket?{' '}
        <Link to="/register" className="font-semibold text-forest hover:text-deep-green hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
