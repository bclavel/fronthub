/**
 * Profile Feature Integration Test
 * Tests authenticated user viewing their profile
 *
 * Covers:
 * - Profile page displays correct user information
 * - Email, firstName, lastName, avatar, join date all shown
 */

import { render, screen } from '@testing-library/react';
import { ProfileDisplay } from '@/components/profile/ProfileDisplay';

describe('Profile Feature Integration', () => {
  it('displays complete user profile with all fields', () => {
    // Mock authenticated user with complete profile
    const mockUser = {
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      avatar: 'JD',
      createdAt: new Date('2025-01-15T10:00:00.000Z'),
    };

    render(<ProfileDisplay user={mockUser} />);

    // Verify all user information is displayed
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('Doe')).toBeInTheDocument();
    expect(screen.getByText('JD')).toBeInTheDocument();
    expect(screen.getByText(/January 15, 2025/)).toBeInTheDocument();
  });

  it('displays profile with optional fields missing', () => {
    // Mock user without firstName and lastName
    const mockUser = {
      email: 'user@example.com',
      firstName: undefined,
      lastName: undefined,
      avatar: 'US',
      createdAt: new Date('2025-02-20T14:30:00.000Z'),
    };

    render(<ProfileDisplay user={mockUser} />);

    // Verify email and avatar are shown
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
    expect(screen.getByText('US')).toBeInTheDocument();
    expect(screen.getByText(/February 20, 2025/)).toBeInTheDocument();

    // Verify optional fields are not shown
    expect(screen.queryByText('First Name')).not.toBeInTheDocument();
    expect(screen.queryByText('Last Name')).not.toBeInTheDocument();
  });
});
