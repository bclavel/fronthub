/**
 * User model with Mongoose schema for MongoDB
 * Handles user authentication data with password hashing and avatar generation
 */

import mongoose, { Schema, Document } from 'mongoose';
import { generateAvatarInitial } from '@/lib/auth/avatar';

/**
 * User document interface extending Mongoose Document
 * Represents a user in the authentication system
 */
export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  avatar: string;
  role: 'user' | 'admin';
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Mongoose schema for User model
 * Enforces data validation, uniqueness constraints, and indexes
 */
const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
    },
    firstName: {
      type: String,
      trim: true,
      default: '',
    },
    lastName: {
      type: String,
      trim: true,
      default: '',
    },
    avatar: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

/**
 * Pre-save middleware to generate avatar initial on user creation
 * Generates avatar from firstName and lastName, or email as fallback
 */
UserSchema.pre('save', function (next) {
  // Only generate avatar on new user creation (not on updates)
  if (this.isNew && !this.avatar) {
    this.avatar = generateAvatarInitial(
      this.firstName,
      this.lastName,
      this.email
    );
  }
  next();
});

/**
 * Pre-save middleware to hash password before storing
 * Only hashes if password is modified to avoid rehashing on every save
 */
UserSchema.pre('save', async function (next) {
  // Skip if password hasn't been modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Import bcrypt dynamically for better tree-shaking
    const bcrypt = await import('bcrypt');

    // Hash password with 10 salt rounds (balance security and performance)
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error as Error);
  }
});

/**
 * Export User model
 * Uses existing model if already compiled (for hot reloading in development)
 */
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
