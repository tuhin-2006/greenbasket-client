import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/schemas/auth.schema';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { notify } from '@/utils/toast';

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      const res = await authService.forgotPassword(values.email);
      setSubmitted(true);
      notify.success('Reset requested', res.message);
    } catch (error) {
      notify.error('Request failed', getApiErrorMessage(error));
    }
  };

  return (
    <div className="rounded-[var(--radius-xl)] border border-border-subtle bg-white p-7 shadow-[var(--shadow-card)] sm:p-9">
      <div className="text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-deep-green sm:text-3xl">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-sm text-muted-ink">
          Enter your email and we&apos;ll prepare a password reset link for your account.
        </p>
      </div>

      {submitted ? (
        <div className="mt-6 rounded-[var(--radius-md)] border border-forest-100 bg-forest-50 p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-forest" />
          <p className="mt-3 text-sm font-semibold text-deep-green">Check your inbox</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-ink">
            If an account matches that email, a reset link valid for 30 minutes has been prepared.
          </p>
        </div>
      ) : (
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
          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Send Reset Link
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
