import type { Metadata } from 'next';
import Image from 'next/image';
import { signOut } from '../../../auth';
import { requireAdmin } from '../../../lib/admin-auth';

export const metadata: Metadata = { title: 'Dashboard' };

async function logOutAdmin() {
  'use server';
  await signOut({ redirectTo: '/admin/login' });
}

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();

  return <main className="min-h-screen bg-[#080807] px-4 py-8 text-[#f7f3ea] sm:px-8 lg:px-12">
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-col gap-6 border-b border-white/10 pb-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/img/bkLogo.png" alt="Abdullah Parfum" width={87} height={56} priority className="h-12 w-auto object-contain" />
          <div>
            <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.28em] text-[#d5b56f]">Administration</p>
            <h1 className="m-0 font-serif text-3xl font-medium">Dashboard</h1>
          </div>
        </div>
        <div className="flex items-center justify-between gap-5 sm:justify-end">
          <div className="min-w-0 text-left sm:text-right">
            <p className="mb-1 truncate text-sm font-medium text-white">{admin.name}</p>
            <p className="m-0 truncate text-xs text-white/50">{admin.email}</p>
          </div>
          <form action={logOutAdmin}>
            <button className="min-h-10 rounded-full border border-[#d5b56f]/35 px-4 text-xs font-semibold tracking-wide text-[#e5c987] transition-colors hover:border-[#e5c987] hover:bg-[#d5b56f]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5b56f]" type="submit">Log out</button>
          </form>
        </div>
      </header>

      <section className="mt-10 rounded-2xl border border-white/10 bg-[linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.015))] p-6 sm:p-9" aria-labelledby="welcome-title">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-[#d5b56f]">Secure workspace</p>
        <h2 className="mb-3 font-serif text-2xl font-medium sm:text-3xl" id="welcome-title">Welcome, {admin.name}</h2>
        <p className="mb-0 max-w-2xl text-sm leading-7 text-white/60">Your administrator session is active. This workspace is ready for future store operations.</p>
      </section>
    </div>
  </main>;
}
