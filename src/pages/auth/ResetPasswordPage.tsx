import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/auth.schema';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { notify } from '@/utils/toast';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      const res = await authService.resetPassword(token, values.password);
      notify.success('Password updated', res.message);
      navigate('/login');
    } catch (error) {
      notify.error('Reset failed', getApiErrorMessage(error));
    }
  };

  return (
    <div className="rounded-[var(--radius-xl)] border border-border-subtle bg-white p-7 shadow-[var(--shadow-card)] sm:p-9">
      <div className="text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-deep-green sm:text-3xl">
          Reset Password
        </h1>
        <p className="mt-1.5 text-sm text-muted-ink">
          Choose a strong new password for your GreenBasket account.
        </p>
      </div>

      {!token ? (
        <div className="mt-6 rounded-[var(--radius-md)] border border-danger/25 bg-danger-soft p-5 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-danger" />
          <p className="mt-3 text-sm font-semibold text-danger">Missing reset token</p>
          <p className="mt-1 text-xs text-muted-ink">
            Please open the full reset link sent to your email or request a new one.
          </p>
          <Link to="/forgot-password" className="mt-4 inline-block">
            <Button size="sm" variant="outline">
              Request New Link
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <Input
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Min 6 chars, upper & lowercase"
            autoComplete="new-password"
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

          <Input
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Update Password
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-deep-green hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
