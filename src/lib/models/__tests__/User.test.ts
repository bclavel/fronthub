/**
 * User model tests
 * Tests core functionality of User model including creation, validation, password hashing, and avatar generation
 * @jest-environment node
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User, { IUser } from '@/lib/models/User';
import bcrypt from 'bcrypt';

let mongoServer: MongoMemoryServer;

/**
 * Setup: Connect to in-memory MongoDB before all tests
 */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

/**
 * Teardown: Clean up database and disconnect after all tests
 */
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

/**
 * Clean up: Clear database between tests for isolation
 */
afterEach(async () => {
  await User.deleteMany({});
});

describe('User Model', () => {
  /**
   * Test 1: User document creation with valid email and password
   */
  it('should create a user with valid email and password', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    };

    const user = new User(userData);
    const savedUser = await user.save();

    expect(savedUser._id).toBeDefined();
    expect(savedUser.email).toBe('test@example.com');
    expect(savedUser.firstName).toBe('John');
    expect(savedUser.lastName).toBe('Doe');
    expect(savedUser.role).toBe('user'); // Default role
    expect(savedUser.createdAt).toBeDefined();
    expect(savedUser.updatedAt).toBeDefined();
  });

  /**
   * Test 2: Email uniqueness constraint enforcement
   */
  it('should enforce email uniqueness constraint', async () => {
    const userData = {
      email: 'duplicate@example.com',
      password: 'password123',
    };

    // Create first user
    const user1 = new User(userData);
    await user1.save();

    // Attempt to create second user with same email
    const user2 = new User(userData);

    await expect(user2.save()).rejects.toThrow();
  });

  /**
   * Test 3: Avatar initial generation from firstName and lastName
   */
  it('should generate avatar initial from firstName and lastName', async () => {
    const userData = {
      email: 'john.doe@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    };

    const user = new User(userData);
    const savedUser = await user.save();

    expect(savedUser.avatar).toBe('JD');
  });

  /**
   * Test 4: Avatar fallback to email when firstName and lastName are empty
   */
  it('should generate avatar from email when firstName and lastName are empty', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'password123',
      firstName: '',
      lastName: '',
    };

    const user = new User(userData);
    const savedUser = await user.save();

    expect(savedUser.avatar).toBe('TE');
  });

  /**
   * Test 5: Password hashing on save
   */
  it('should hash password before saving to database', async () => {
    const plainPassword = 'password123';
    const userData = {
      email: 'hash@example.com',
      password: plainPassword,
    };

    const user = new User(userData);
    const savedUser = await user.save();

    // Verify password is hashed (not plaintext)
    expect(savedUser.password).not.toBe(plainPassword);
    expect(savedUser.password).toMatch(/^\$2[aby]\$/); // bcrypt hash pattern

    // Verify bcrypt can compare the hashed password
    const isMatch = await bcrypt.compare(plainPassword, savedUser.password);
    expect(isMatch).toBe(true);
  });

  /**
   * Test 6: Case-insensitive email handling
   */
  it('should store email in lowercase regardless of input case', async () => {
    const userData = {
      email: 'Test@Example.COM',
      password: 'password123',
    };

    const user = new User(userData);
    const savedUser = await user.save();

    expect(savedUser.email).toBe('test@example.com');
  });

  /**
   * Test 7: Avatar generation with only firstName provided
   */
  it('should generate avatar from firstName when lastName is empty', async () => {
    const userData = {
      email: 'john@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: '',
    };

    const user = new User(userData);
    const savedUser = await user.save();

    expect(savedUser.avatar).toBe('JO');
  });

  /**
   * Test 8: Password not rehashed on non-password updates
   */
  it('should not rehash password when updating other fields', async () => {
    const userData = {
      email: 'nohash@example.com',
      password: 'password123',
      firstName: 'John',
    };

    const user = new User(userData);
    const savedUser = await user.save();
    const firstHash = savedUser.password;

    // Update firstName without changing password
    savedUser.firstName = 'Jane';
    const updatedUser = await savedUser.save();

    // Password hash should remain the same
    expect(updatedUser.password).toBe(firstHash);
  });
});
