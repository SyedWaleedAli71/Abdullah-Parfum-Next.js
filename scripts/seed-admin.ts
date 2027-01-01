import mongoose from 'mongoose';
import { loadEnvConfig } from '@next/env';
import { z } from 'zod';
import { connectMongo } from '../src/lib/mongodb.js';
import { User } from '../src/models/User.js';

const seedEnvironmentSchema = z.object({
  ADMIN_EMAIL: z.string().trim().max(254).email(),
  ADMIN_PASSWORD: z.string().min(12).max(1024),
  ADMIN_NAME: z.string().trim().min(1).max(120).optional(),
});

loadEnvConfig(process.cwd());

async function seedAdmin(): Promise<void> {
  const parsed = seedEnvironmentSchema.safeParse(process.env);
  if (!parsed.success || Buffer.byteLength(parsed.data.ADMIN_PASSWORD, 'utf8') > 72) {
    throw new Error('Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD between 12 and 72 UTF-8 bytes.');
  }

  const email = parsed.data.ADMIN_EMAIL.toLowerCase();
  await connectMongo();

  const existingUser = await User.findOne({ email }).exec();
  if (existingUser) {
    if (existingUser.role !== 'admin') {
      throw new Error('The configured admin email belongs to a non-admin account; no role was changed.');
    }
    console.log('An admin with this email already exists. No changes were made.');
    return;
  }

  try {
    await User.create({
      name: parsed.data.ADMIN_NAME ?? 'Abdullah Parfum Admin',
      email,
      password: parsed.data.ADMIN_PASSWORD,
      role: 'admin',
      isActive: true,
    });
    console.log('Initial admin account created.');
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      const winner = await User.findOne({ email }).exec();
      if (winner?.role === 'admin') {
        console.log('An admin with this email already exists. No changes were made.');
        return;
      }
    }
    throw error;
  }
}

try {
  await seedAdmin();
} catch {
  console.error('Admin seeding failed. Check the required environment variables and MongoDB connectivity.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
