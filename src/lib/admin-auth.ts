import { redirect } from 'next/navigation';
import { auth } from '../auth';
import { connectMongo } from './mongodb';
import { User } from '../models/User';

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) redirect('/admin/login');

  await connectMongo();
  const user = await User.findById(userId).select('name email role isActive').lean();

  if (!user || user.role !== 'admin' || !user.isActive) redirect('/admin/login');

  return { id: user._id.toString(), name: user.name, email: user.email };
}
