'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Contact, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { customerLogin } from '@/lib/customer-auth';
import {
  firstCustomerFieldError,
  mapCustomerUserToCookie,
} from '@/lib/customer-auth-types';
import { persistCustomerSession, type UserCookie } from '@/action/token';
import { toast } from 'sonner';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { readSafeRedirectParam } from '@/lib/signin';

const BD_PHONE_REGEX = /^(\+880|880|0)?1[3-9]\d{8}$/;

function isValidLoginIdentifier(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes('@')) {
    return z.string().email().safeParse(trimmed).success;
  }
  return BD_PHONE_REGEX.test(trimmed.replace(/\s/g, ''));
}

const loginSchema = z.object({
  login: z
    .string()
    .min(1, 'Email or phone number is required')
    .refine(
      isValidLoginIdentifier,
      'Please enter a valid email or Bangladeshi phone number',
    ),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm({
  setOpen,
  onLoginSuccess,
  initialLogin = '',
  redirectTo = null,
}: {
  setOpen?: (open: boolean) => void;
  /** Prefill from `/signin?login=` or legacy `/signin?email=` */
  initialLogin?: string;
  onLoginSuccess?: (user: UserCookie) => void;
  /** Optional redirect after login on standalone sign-in page. */
  redirectTo?: string | null;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      login: initialLogin,
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      const response = await customerLogin(data.login.trim(), data.password);

      if (response.success && response.data?.access_token) {
        const loginId = data.login.trim();
        const cookieUser: UserCookie = response.data.user
          ? mapCustomerUserToCookie(response.data.user)
          : {
              id: 0,
              name: loginId,
              email: loginId.includes('@') ? loginId : '',
              phone: loginId.includes('@') ? null : loginId,
              profile_image: null,
            };

        await persistCustomerSession(
          response.data.access_token,
          loginId,
          cookieUser,
        );
        onLoginSuccess?.(cookieUser);

        toast.success(response.message || 'Login successful.');
        setOpen?.(false);

        const safeRedirect =
          readSafeRedirectParam(redirectTo) ??
          readSafeRedirectParam(
            new URLSearchParams(window.location.search).get('redirect'),
          );
        const destination = safeRedirect ?? (setOpen ? null : '/account');

        if (destination) {
          router.replace(destination);
        }
        router.refresh();
      } else {
        toast.error(
          firstCustomerFieldError(response.errors) ||
            response.message ||
            'Login failed.',
        );
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="login"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-foreground">
                Email or phone number
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Contact className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="you@email.com or 01XXXXXXXXX"
                    className="pl-10"
                    autoComplete="username"
                    inputMode="email"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel className="text-sm font-medium text-foreground">
                  Password
                </FormLabel>
              </div>
              <FormControl>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    className="pl-10 pr-10"
                    autoComplete="current-password"
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-headerBg/40"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </Button>

        <GoogleSignInButton />
      </form>
    </Form>
  );
}
