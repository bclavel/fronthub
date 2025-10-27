/**
 * Avatar generation utility tests
 * Tests avatar initial generation from firstName, lastName, and email
 */

import { generateAvatarInitial } from '@/lib/auth/avatar';

describe('generateAvatarInitial', () => {
  it('should generate initials from firstName and lastName', () => {
    const result = generateAvatarInitial('John', 'Doe', 'john@example.com');
    expect(result).toBe('JD');
  });

  it('should generate initials from firstName only when lastName is empty', () => {
    const result = generateAvatarInitial('John', '', 'john@example.com');
    expect(result).toBe('JO');
  });

  it('should generate initials from lastName only when firstName is empty', () => {
    const result = generateAvatarInitial('', 'Doe', 'test@example.com');
    expect(result).toBe('DO');
  });

  it('should fallback to email when both firstName and lastName are empty', () => {
    const result = generateAvatarInitial('', '', 'test@example.com');
    expect(result).toBe('TE');
  });

  it('should handle names with extra spaces', () => {
    const result = generateAvatarInitial('  John  ', '  Doe  ', 'john@example.com');
    expect(result).toBe('JD');
  });

  it('should convert initials to uppercase', () => {
    const result = generateAvatarInitial('john', 'doe', 'john@example.com');
    expect(result).toBe('JD');
  });
});
