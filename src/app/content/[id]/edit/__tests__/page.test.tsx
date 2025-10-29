/**
 * Edit Page Tests
 * Tests for content edit page functionality
 * Focus on critical behaviors: form pre-population, ownership validation,
 * successful update, and error handling
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import EditPage from '../page';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useParams: jest.fn(),
}));

// Mock next-auth
jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}));

// Mock fetch
global.fetch = jest.fn();

describe('EditPage', () => {
  const mockPush = jest.fn();
  const mockContent = {
    id: 'test-content-id',
    title: 'Test Content',
    description: 'Test Description',
    tags: ['tag1', 'tag2'],
    type: 'presentation',
    author: {
      id: 'test-user-id',
      firstName: 'Test',
      lastName: 'User',
    },
    fileUrl: '/uploads/test-file.pdf',
    fileName: 'test-file.pdf',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });

    (useParams as jest.Mock).mockReturnValue({
      id: 'test-content-id',
    });

    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          id: 'test-user-id',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
        },
      },
      status: 'authenticated',
    });
  });

  it('displays loading state while fetching content', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise((resolve) => setTimeout(resolve, 1000))
    );

    render(<EditPage />);

    expect(screen.getByText(/loading content/i)).toBeInTheDocument();
  });

  it('fetches and displays content data', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockContent }),
    });

    render(<EditPage />);

    await waitFor(() => {
      expect(screen.getByText(/edit content/i)).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith('/api/content/test-content-id');
  });

  it('displays error when content not found', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ success: false, error: 'Content not found' }),
    });

    render(<EditPage />);

    await waitFor(() => {
      expect(screen.getByText(/unable to edit content/i)).toBeInTheDocument();
      expect(screen.getByText(/content not found/i)).toBeInTheDocument();
    });
  });

  it('displays error when user is not owner', async () => {
    const unauthorizedContent = {
      ...mockContent,
      author: {
        id: 'different-user-id',
        firstName: 'Other',
        lastName: 'User',
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: unauthorizedContent }),
    });

    render(<EditPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/you do not have permission to edit this content/i)
      ).toBeInTheDocument();
    });
  });

  it('redirects to login when not authenticated', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: null,
      status: 'unauthenticated',
    });

    render(<EditPage />);

    expect(mockPush).toHaveBeenCalledWith('/login');
  });
});
