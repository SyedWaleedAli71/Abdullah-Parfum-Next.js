import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import { connectMongo } from './lib/mongodb';
import { LoginAttempt } from './models/LoginAttempt';
import { User } from './models/User';

const loginWindowMs = 15 * 60 * 1000;
const maxFailedAttempts = 5;
let dummyPasswordHash: Promise<string> | undefined;

const credentialsSchema = z.object({
  email: z.string().trim().min(1).max(254).email(),
  password: z.string().min(1).max(1024),
});

function loginAttemptKey(email: string): string {
  return createHash('sha256').update(`admin-login:${email}`).digest('hex');
}

function getDummyPasswordHash(): Promise<string> {
  dummyPasswordHash ??= bcrypt.hash(randomBytes(32).toString('base64url'), 12);
  return dummyPasswordHash;
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === 11000;
}

async function recordFailedAttempt(key: string, now: Date): Promise<number> {
  const cutoff = new Date(now.getTime() - loginWindowMs);
  const expiry = new Date(now.getTime() + loginWindowMs * 2);

  for (let retry = 0; retry < 3; retry += 1) {
    try {
      const restarted = await LoginAttempt.findOneAndUpdate(
        { _id: key, windowStartedAt: { $lte: cutoff } },
        { $set: { failureCount: 1, windowStartedAt: now, expiresAt: expiry } },
        { upsert: true, new: true, setDefaultsOnInsert: false },
      ).lean();
      if (restarted) return restarted.failureCount;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }

    const incremented = await LoginAttempt.findOneAndUpdate(
      { _id: key, windowStartedAt: { $gt: cutoff } },
      { $inc: { failureCount: 1 }, $set: { expiresAt: expiry } },
      { new: true },
    ).lean();
    if (incremented) return incremented.failureCount;
  }

  throw new Error('Could not update the login rate limit.');
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  useSecureCookies: process.env.NODE_ENV === 'production',
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  pages: { signIn: '/admin/login' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success || Buffer.byteLength(parsed.data.password, 'utf8') > 72) return null;

        const email = parsed.data.email.toLowerCase();
        const password = parsed.data.password;
        const attemptKey = loginAttemptKey(email);

        await connectMongo();
        await Promise.all([User.init(), LoginAttempt.init()]);

        const previousAttempt = await LoginAttempt.findById(attemptKey).lean();
        if (
          previousAttempt
          && Date.now() - previousAttempt.windowStartedAt.getTime() < loginWindowMs
          && previousAttempt.failureCount >= maxFailedAttempts
        ) {
          return null;
        }

        const user = await User.findOne({ email }).select('+password').exec();
        const dummyHash = await getDummyPasswordHash();
        const hash = user?.password ?? dummyHash;
        const passwordMatches = await bcrypt.compare(password, hash);

        if (!user || !passwordMatches || !user.isActive || user.role !== 'admin') {
          await recordFailedAttempt(attemptKey, new Date());
          return null;
        }

        await LoginAttempt.deleteOne({ _id: attemptKey });

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.userId = String(user.id);
        token.role = user.role === 'admin' ? 'admin' : 'customer';
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.userId === 'string' ? token.userId : token.sub ?? '';
        session.user.role = token.role === 'admin' ? 'admin' : 'customer';
      }
      return session;
    },
  },
});
