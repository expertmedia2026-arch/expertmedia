'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { HiArrowLeft, HiEnvelope, HiEye, HiEyeSlash, HiLockClosed } from 'react-icons/hi2';
import { friendlyErrorMessage, messageFromApiBody } from '@/lib/friendly-error';
import { LinkSpinner } from '@/app/_components/LoadingLink';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        window.location.href = data?.redirectTo || '/admin';
        return;
      }
      setError(messageFromApiBody(data, 'Login failed. Check your email and password.'));
    } catch (err) {
      setError(friendlyErrorMessage(err, 'Network error — could not reach the server.'));
    }
    setLoading(false);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-neutral-50 text-neutral-900">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        {/* Brand plane */}
        <section className="relative hidden overflow-hidden bg-neutral-950 text-white lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-12 xl:px-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(239,68,68,0.55), transparent 42%), radial-gradient(circle at 80% 70%, rgba(239,68,68,0.28), transparent 36%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08] [mask-image:linear-gradient(to_bottom,black,transparent)]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.65) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <div className="login-orb pointer-events-none absolute -left-16 top-24 h-64 w-64 rounded-full bg-red-500/25 blur-3xl" />
          <div className="login-orb-delay pointer-events-none absolute bottom-10 right-0 h-72 w-72 rounded-full bg-red-600/20 blur-3xl" />

          <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3">
            <Image src="/images/logo2.png" alt="Expert Media Solutions" width={160} height={48} className="h-10 w-auto" priority />
          </Link>

          <div className="relative z-10 max-w-lg login-fade">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-red-300/90">Expert Media Solutions</p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight xl:text-5xl">
              Sign in to your workspace
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-300">
              Access dashboards, client tools, and HR systems in one secure place.
            </p>
          </div>

          <p className="relative z-10 text-xs text-neutral-500">
            Secure access for EMS staff, HR, and client accounts.
          </p>
        </section>

        {/* Form plane */}
        <section className="relative flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-14 xl:px-20">
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-80"
            style={{
              backgroundImage:
                'radial-gradient(ellipse at top right, rgba(239,68,68,0.08), transparent 42%), linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%)',
            }}
          />

          <div className="mx-auto w-full max-w-md login-fade">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors hover:text-neutral-900 lg:mb-10"
            >
              <HiArrowLeft className="h-4 w-4" aria-hidden />
              Back to site
            </Link>

            <div className="mb-8 lg:hidden">
              <Link href="/" className="inline-flex">
                <Image src="/images/logo.png" alt="Expert Media Solutions" width={140} height={42} className="h-9 w-auto" priority />
              </Link>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-950">Welcome back</h2>
              <p className="mt-2 text-sm text-neutral-500">Enter your credentials to continue.</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-sm font-medium text-neutral-700">
                  Email
                </label>
                <div className="relative">
                  <HiEnvelope className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
                  <input
                    id="login-email"
                    className="w-full rounded-xl border border-neutral-200 bg-white py-3 pl-11 pr-3.5 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-red-400 focus:ring-4 focus:ring-red-500/10"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-sm font-medium text-neutral-700">
                  Password
                </label>
                <div className="relative">
                  <HiLockClosed className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
                  <input
                    id="login-password"
                    className="w-full rounded-xl border border-neutral-200 bg-white py-3 pl-11 pr-12 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-red-400 focus:ring-4 focus:ring-red-500/10"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  >
                    {showPassword ? <HiEyeSlash className="h-4 w-4" /> : <HiEye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,transform,box-shadow] hover:bg-red-600 hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative inline-flex items-center gap-2">
                  {loading ? (
                    <>
                      <LinkSpinner className="h-4 w-4" />
                      Signing in…
                    </>
                  ) : (
                    'Sign in'
                  )}
                </span>
              </button>
            </form>

            <div className="mt-8 border-t border-neutral-200 pt-6 text-center text-sm text-neutral-500">
              New here?{' '}
              <Link href="/signup" className="font-medium text-red-600 transition-colors hover:text-red-700">
                Create an account
              </Link>
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        .login-fade {
          animation: loginFade 560ms ease-out both;
        }
        .login-orb {
          animation: loginOrb 9s ease-in-out infinite alternate;
        }
        .login-orb-delay {
          animation: loginOrb 11s ease-in-out infinite alternate-reverse;
        }
        @keyframes loginFade {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes loginOrb {
          from {
            transform: translate3d(0, 0, 0) scale(1);
          }
          to {
            transform: translate3d(18px, -14px, 0) scale(1.08);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .login-fade,
          .login-orb,
          .login-orb-delay {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}
