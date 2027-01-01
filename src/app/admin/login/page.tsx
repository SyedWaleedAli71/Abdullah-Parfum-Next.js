import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '../../../auth';
import LoginForm from '../../../components/admin/LoginForm';

export const metadata: Metadata = { title: 'Admin Login' };

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user.role === 'admin') redirect('/admin/dashboard');

  return <LoginForm />;
}
