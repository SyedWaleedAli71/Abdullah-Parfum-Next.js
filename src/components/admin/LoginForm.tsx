'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        redirectTo: '/admin/dashboard',
      });

      if (result?.ok) {
        router.replace(result.url ?? '/admin/dashboard');
        router.refresh();
      } else {
        setErrorMessage('Email or password is incorrect.');
      }
    } catch {
      setErrorMessage('Sign-in is temporarily unavailable. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#080807] px-4 py-12 text-[#f7f3ea] sm:px-6">
    <section className="w-full max-w-md rounded-2xl border border-[#d2b675]/20 bg-[linear-gradient(155deg,#181714,#10100f_58%,#15120d)] p-6 shadow-[0_24px_80px_rgba(0,0,0,.48)] sm:p-9">
      <div className="mb-8 flex flex-col items-center text-center">
        <Link href="/" aria-label="Abdullah Parfum home" className="mb-6 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5b56f]">
          <Image src="/img/bkLogo.png" alt="Abdullah Parfum" width={87} height={56} priority className="h-14 w-auto object-contain" />
        </Link>
        <span className="mb-3 inline-flex size-11 items-center justify-center rounded-full border border-[#d5b56f]/30 bg-[#d5b56f]/[0.08] text-[#d5b56f]">
          <LockKeyhole size={19} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#d5b56f]">Private access</p>
        <h1 className="m-0 font-serif text-3xl font-medium tracking-wide text-[#f7f3ea]">Admin sign in</h1>
        <p className="mb-0 mt-3 text-sm leading-6 text-white/55">Sign in to manage the Abdullah Parfum workspace.</p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block text-xs font-medium tracking-wide text-white/80" htmlFor="admin-email">Email address</label>
          <input
            autoComplete="username"
            className="min-h-12 w-full rounded-lg border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition-[border-color,box-shadow] placeholder:text-white/30 focus:border-[#d5b56f]/70 focus:ring-2 focus:ring-[#d5b56f]/15"
            id="admin-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
            maxLength={254}
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium tracking-wide text-white/80" htmlFor="admin-password">Password</label>
          <div className="relative">
            <input
              autoComplete="current-password"
              className="min-h-12 w-full rounded-lg border border-white/10 bg-black/30 py-3 pl-4 pr-12 text-sm text-white outline-none transition-[border-color,box-shadow] placeholder:text-white/30 focus:border-[#d5b56f]/70 focus:ring-2 focus:ring-[#d5b56f]/15"
              id="admin-password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              maxLength={72}
              required
            />
            <button
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              aria-pressed={passwordVisible}
              className="absolute inset-y-0 right-1 grid w-10 place-items-center rounded-md text-white/55 transition-colors hover:text-[#e5c987] focus-visible:outline-2 focus-visible:outline-[#d5b56f]"
              onClick={() => setPasswordVisible((visible) => !visible)}
              type="button"
            >
              {passwordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {errorMessage ? <p className="m-0 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2.5 text-sm text-red-200" role="alert">{errorMessage}</p> : null}

        <button
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#c39a53] to-[#f0dfb8] px-5 text-sm font-semibold tracking-wide text-[#17130d] shadow-[0_8px_24px_rgba(197,157,85,.14)] transition-[transform,filter,opacity] duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0dfb8] disabled:cursor-wait disabled:opacity-65 motion-reduce:transition-none"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Signing in…' : 'Sign in securely'}
        </button>
      </form>
      <p className="mb-0 mt-6 text-center text-[11px] leading-5 text-white/35">Administrator accounts are provisioned securely and cannot be created here.</p>
    </section>
  </main>;
}
