import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Circle, Eye, EyeOff, Image, Lock, Mail, Store, User } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button, Input, Select } from '@/components/ui';
import { registerSchema, type RegisterFormValues } from '@/schemas/auth.schema';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { notify } from '@/utils/toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      photoUrl: '',
      password: '',
      role: 'customer',
      storeName: '',
    },
  });

  const selectedRole = watch('role');
  const passwordValue = watch('password') || '';

  const checks = [
    { label: 'At least 6 characters', passed: passwordValue.length >= 6 },
    { label: 'One uppercase letter (A–Z)', passed: /[A-Z]/.test(passwordValue) },
    { label: 'One lowercase letter (a–z)', passed: /[a-z]/.test(passwordValue) },
  ];

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const result = await authService.register(values);
      notify.success(
        'Registration complete',
        result.message || 'Your account has been created. Please sign in.',
      );
      navigate('/login');
    } catch (error) {
      notify.error('Registration failed', getApiErrorMessage(error));
    }
  };

  return (
    <div className="rounded-[var(--radius-xl)] border border-border-subtle bg-white p-7 shadow-[var(--shadow-card)] sm:p-9">
      <div className="text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-deep-green sm:text-3xl">
          Create Account
        </h1>
        <p className="mt-1.5 text-sm text-muted-ink">
          Join GreenBasket as a shopper or apply as a Store Manager.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Input
          label="Full Name"
          placeholder="e.g. Nadia Rahman"
          autoComplete="name"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          {...register('name')}
        />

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
          label="Photo URL (Optional)"
          placeholder="https://example.com/avatar.jpg"
          leftIcon={<Image className="h-4 w-4" />}
          error={errors.photoUrl?.message}
          {...register('photoUrl')}
        />

        <Select
          label="Account Role"
          options={[
            { label: 'Normal User (Customer)', value: 'customer' },
            { label: 'Store Manager (Requires Admin Approval)', value: 'manager' },
          ]}
          error={errors.role?.message}
          {...register('role')}
        />

        {selectedRole === 'manager' && (
          <div className="space-y-3 rounded-[var(--radius-md)] border border-forest-100 bg-forest-50 p-3.5">
            <Input
              label="Store Name"
              placeholder="e.g. Green Valley Market"
              leftIcon={<Store className="h-4 w-4" />}
              error={errors.storeName?.message}
              {...register('storeName')}
            />
            <p className="text-xs text-deep-green/85">
              For security, Store Manager accounts remain <strong>pending</strong> until approved by
              an administrator.
            </p>
          </div>
        )}

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Create a strong password"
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

        <ul className="space-y-1.5 rounded-[var(--radius-md)] bg-warm-cream p-3 text-xs">
          {checks.map((item) => (
            <li
              key={item.label}
              className={`flex items-center gap-2 ${
                item.passed ? 'font-semibold text-forest' : 'text-muted-ink'
              }`}
            >
              {item.passed ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Circle className="h-3.5 w-3.5 shrink-0" />
              )}
              {item.label}
            </li>
          ))}
        </ul>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Register Account
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-ink">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>or sign up with</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <GoogleSignInButton mode="signup" />

      <p className="mt-6 text-center text-sm text-muted-ink">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-forest hover:text-deep-green hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
