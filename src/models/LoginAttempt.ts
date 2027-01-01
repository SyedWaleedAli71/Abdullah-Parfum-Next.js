import { model, models, Schema } from 'mongoose';

export interface LoginAttemptRecord {
  _id: string;
  failureCount: number;
  windowStartedAt: Date;
  expiresAt: Date;
}

const loginAttemptSchema = new Schema<LoginAttemptRecord>(
  {
    _id: { type: String, required: true },
    failureCount: { type: Number, required: true, default: 0 },
    windowStartedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

loginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LoginAttempt = models.LoginAttempt
  ?? model<LoginAttemptRecord>('LoginAttempt', loginAttemptSchema);
