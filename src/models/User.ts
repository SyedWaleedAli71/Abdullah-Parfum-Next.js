import bcrypt from 'bcryptjs';
import { model, models, Schema, type HydratedDocument } from 'mongoose';

export type UserRole = 'admin' | 'customer';

export interface UserRecord {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<UserRecord>;

const userSchema = new Schema<UserRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      set: (email: string) => email.trim().toLowerCase(),
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'customer'], default: 'customer', required: true },
    isActive: { type: Boolean, default: true, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, result) {
        const { password: _password, ...safeResult } = result;
        return safeResult;
      },
    },
    toObject: {
      transform(_document, result) {
        const { password: _password, ...safeResult } = result;
        return safeResult;
      },
    },
  },
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

export const User = models.User ?? model<UserRecord>('User', userSchema);
