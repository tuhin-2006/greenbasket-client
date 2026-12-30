import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Store, User } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button, Input } from '@/components/ui';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { getRoleDashboardPath, useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

const DEMO_ACCOUNTS = [
  {
    role: 'Customer',
    email: 'customer@greenbasket.com',
    password: 'Customer@GreenBasket2026',
    icon: User,
    badgeCls: 'bg-forest-50 text-forest',
  },
  {
    role: 'Store Manager',
    email: 'manager@greenbasket.com',
    password: 'Manager@GreenBasket2026',
    icon: Store,
    badgeCls: 'bg-info-soft text-info',
  },
  {
    role: 'Admin',
    email: 'admin@greenbasket.com',
    password: 'Admin@GreenBasket2026',
    icon: ShieldCheck,
    badgeCls: 'bg-lime-soft text-deep-green',
  },
] as const;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [showPassword, setShowPassword] = useState(false);

  const intendedFrom = (location.state as { from?: string } | null)?.from;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const fillDemoAccount = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setValue('email', account.email, { shouldValidate: true, shouldDirty: true });
    setValue('password', account.password, { shouldValidate: true, shouldDirty: true });
    notify.info(`${account.role} filled`, 'Click "Sign In" to continue.');
  };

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
    <div className="gb-glass rounded-[var(--radius-xl)] p-7 shadow-[var(--shadow-overlay)] ring-1 ring-white/80 sm:p-9">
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

      {/* Quick Demo Credentials */}
      <div className="mt-6 rounded-[var(--radius-lg)] border border-border-subtle bg-warm-cream/80 p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className="font-[var(--font-display)] text-xs font-bold uppercase tracking-wide text-deep-green">
            Demo Credentials
          </p>
          <span className="text-[10px] font-medium text-muted-ink">Click to auto-fill</span>
        </div>
        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = acc.icon;
            return (
              <button
                key={acc.role}
                type="button"
                onClick={() => fillDemoAccount(acc)}
                className="flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-md)] border border-border-subtle bg-white px-3 py-2 text-left transition-all hover:border-forest hover:bg-forest-50/40 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${acc.badgeCls}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink">{acc.role}</p>
                    <p className="truncate font-mono text-[10px] text-muted-ink">{acc.email}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-forest-50 px-2 py-0.5 text-[10px] font-semibold text-deep-green">
                  Use
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-center font-mono text-[10px] text-muted-ink">
          Pass: Customer / Manager / Admin + @GreenBasket2026
        </p>
      </div>

      <p className="mt-5 text-center text-sm text-muted-ink">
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
