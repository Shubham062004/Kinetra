import mongoose, { Document, Model, Schema } from 'mongoose';
import { hashPassword } from '../utils/hashPassword';
import bcrypt from 'bcryptjs';
import { DietPreferences } from '../shared/data';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  sessionVersion?: number;
  age?: number;
  height?: number;
  weight?: number;
  fitness_goal?: string;
  weeklyCommitment?: number;
  preferences?: { notifications: boolean };
  dietPreferences?: DietPreferences;
  dietLockUntil?: Date;
  otp_code?: string;
  otp_attempts?: number;
  otp_sent_at?: Date;
  otp_expires_at?: Date;
  createdAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>({
  name: {
      type: String,
      required: true,
  },
  email: {
      type: String,
      required: true,
      unique: true,
  },
  password: {
      select: false,
      type: String,
      required: true,
  },
  age: Number,
  height: Number,
  weight: Number,
  fitness_goal: String,
  weeklyCommitment: { type: Number, min: 1, max: 7 },
  preferences: {
      notifications: { type: Boolean, default: true },
  },
  sessionVersion: { type: Number, default: 0 },
  dietLockUntil: { type: Date, select: false },
  dietPreferences: {
      equationSex: { type: String, enum: ['female', 'male'] },
      activity: { type: String, enum: ['low', 'light', 'moderate', 'high'] },
      dietType: String,
      allergies: { type: [String], default: [] },
      intermittentFasting: { type: Boolean, default: false },
  },
  otp_code: { type: String, select: false },
  otp_expires_at: { type: Date, select: false },
  otp_attempts: { type: Number, select: false },
  otp_sent_at: { type: Date, select: false },
  createdAt: {
      type: Date,
      default: Date.now,
  },
});

UserSchema.set('toJSON', {
    transform(_doc, result) {
        for (const key of ['password', 'sessionVersion', 'otp_code', 'otp_attempts', 'otp_sent_at', 'otp_expires_at']) {
            Reflect.deleteProperty(result, key);
        }
        return result;
    },
});

// Hash password before saving
UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
      return;
  }
  this.password = await hashPassword(this.password);
});

// Compare entered password with hashed password
UserSchema.methods.matchPassword = async function (enteredPassword: string): Promise<boolean> {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
