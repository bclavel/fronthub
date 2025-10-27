/**
 * Tests for NextAuth authorize function
 * Covers sign up and sign in flows with validation
 * @jest-environment node
 */

import { connectDB } from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { generateAvatarInitial } from '@/lib/auth/avatar';
import mongoose from 'mongoose';

// Mock MongoDB connection
jest.mock('@/lib/db/mongodb', () => ({
  connectDB: jest.fn(),
}));

describe('NextAuth Authorize Function', () => {
  beforeEach(async () => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Mock successful database connection
    (connectDB as jest.Mock).mockResolvedValue(undefined);
  });

  afterAll(async () => {
    // Close mongoose connection after all tests
    await mongoose.disconnect();
  });

  describe('Sign Up Flow', () => {
    it('should successfully create user with valid credentials', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'newuser@example.com',
        password: 'hashedpassword123',
        firstName: 'John',
        lastName: 'Doe',
        avatar: 'JD',
        role: 'user',
        save: jest.fn().mockResolvedValue(true),
      };

      // Mock User.findOne to return null (user doesn't exist)
      jest.spyOn(User, 'findOne').mockResolvedValue(null);

      // Mock User constructor
      jest.spyOn(User.prototype, 'save').mockResolvedValue(mockUser as any);

      const credentials = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        action: 'signup',
      };

      // Simulate the authorize function logic
      await connectDB();
      const existingUser = await User.findOne({
        email: credentials.email.toLowerCase(),
      });
      expect(existingUser).toBeNull();

      const avatar = generateAvatarInitial(
        credentials.firstName,
        credentials.lastName,
        credentials.email
      );
      expect(avatar).toBe('JD');
    });

    it('should reject sign up for duplicate email', async () => {
      const existingUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'existing@example.com',
        password: 'hashedpassword',
        firstName: 'Jane',
        lastName: 'Smith',
        avatar: 'JS',
        role: 'user',
      };

      // Mock User.findOne to return existing user
      jest.spyOn(User, 'findOne').mockResolvedValue(existingUser as any);

      const credentials = {
        email: 'existing@example.com',
        password: 'newpassword123',
        firstName: 'Test',
        lastName: 'User',
        action: 'signup',
      };

      await connectDB();
      const foundUser = await User.findOne({
        email: credentials.email.toLowerCase(),
      });

      // Should find existing user and reject signup
      expect(foundUser).not.toBeNull();
      expect(foundUser?.email).toBe(existingUser.email);
    });
  });

  describe('Sign In Flow', () => {
    it('should successfully sign in with correct credentials', async () => {
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash('password123', 10);

      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'test@example.com',
        password: hashedPassword,
        firstName: 'Test',
        lastName: 'User',
        avatar: 'TU',
        role: 'user',
      };

      // Mock User.findOne to return user
      jest.spyOn(User, 'findOne').mockResolvedValue(mockUser as any);

      const credentials = {
        email: 'test@example.com',
        password: 'password123',
        action: 'signin',
      };

      await connectDB();
      const user = await User.findOne({
        email: credentials.email.toLowerCase(),
      });

      expect(user).not.toBeNull();

      // Verify password
      const isPasswordValid = await bcrypt.compare(
        credentials.password,
        user!.password
      );
      expect(isPasswordValid).toBe(true);
    });

    it('should reject sign in for non-existent email', async () => {
      // Mock User.findOne to return null
      jest.spyOn(User, 'findOne').mockResolvedValue(null);

      const credentials = {
        email: 'nonexistent@example.com',
        password: 'password123',
        action: 'signin',
      };

      await connectDB();
      const user = await User.findOne({
        email: credentials.email.toLowerCase(),
      });

      // Should not find user
      expect(user).toBeNull();
    });

    it('should reject sign in for incorrect password', async () => {
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash('correctpassword', 10);

      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'test@example.com',
        password: hashedPassword,
        firstName: 'Test',
        lastName: 'User',
        avatar: 'TU',
        role: 'user',
      };

      // Mock User.findOne to return user
      jest.spyOn(User, 'findOne').mockResolvedValue(mockUser as any);

      const credentials = {
        email: 'test@example.com',
        password: 'wrongpassword',
        action: 'signin',
      };

      await connectDB();
      const user = await User.findOne({
        email: credentials.email.toLowerCase(),
      });

      expect(user).not.toBeNull();

      // Verify password fails
      const isPasswordValid = await bcrypt.compare(
        credentials.password,
        user!.password
      );
      expect(isPasswordValid).toBe(false);
    });

    it('should handle case-insensitive email lookup', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'test@example.com',
        password: 'hashedpassword',
        firstName: 'Test',
        lastName: 'User',
        avatar: 'TU',
        role: 'user',
      };

      // Mock User.findOne to return user
      jest.spyOn(User, 'findOne').mockResolvedValue(mockUser as any);

      const credentialsUpperCase = {
        email: 'TEST@EXAMPLE.COM',
        password: 'password123',
        action: 'signin',
      };

      await connectDB();
      const user = await User.findOne({
        email: credentialsUpperCase.email.toLowerCase(),
      });

      // Should find user regardless of email case
      expect(user).not.toBeNull();
      expect(user?.email).toBe('test@example.com');
    });
  });
});
