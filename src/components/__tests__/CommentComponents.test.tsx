/**
 * Tests for Comment Display Components
 * Testing CommentSection, CommentList, and CommentItem components
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CommentSection from '../CommentSection';
import CommentList from '../CommentList';
import CommentItem from '../CommentItem';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
  }),
}));

describe('Comment Display Components', () => {
  const mockComments = [
    {
      id: 'comment1',
      contentId: 'content1',
      author: {
        id: 'user1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        avatar: undefined,
      },
      text: 'This is a parent comment',
      parentId: null,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    },
    {
      id: 'comment2',
      contentId: 'content1',
      author: {
        id: 'user2',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        avatar: undefined,
      },
      text: 'This is a reply to the parent comment',
      parentId: 'comment1',
      createdAt: new Date('2024-01-01T11:00:00Z'),
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    },
  ];

  describe('CommentSection', () => {
    it('should render empty state when no comments exist', () => {
      render(
        <CommentSection
          contentId="content1"
          initialComments={[]}
          currentUserId="user1"
        />
      );

      expect(
        screen.getByText(/no comments yet/i)
      ).toBeInTheDocument();
    });

    it('should display comment count in header', () => {
      render(
        <CommentSection
          contentId="content1"
          initialComments={mockComments}
          currentUserId="user1"
        />
      );

      expect(screen.getByText(/comments \(2\)/i)).toBeInTheDocument();
    });
  });

  describe('CommentList', () => {
    it('should render parent comments and nested replies', () => {
      render(
        <CommentList
          comments={mockComments}
          currentUserId="user1"
          onCommentDeleted={jest.fn()}
        />
      );

      expect(screen.getByText('This is a parent comment')).toBeInTheDocument();
      expect(
        screen.getByText('This is a reply to the parent comment')
      ).toBeInTheDocument();
    });

    it('should build nested structure from flat array', () => {
      const { container } = render(
        <CommentList
          comments={mockComments}
          currentUserId="user1"
          onCommentDeleted={jest.fn()}
        />
      );

      // Check that reply has indentation class
      const replyElement = container.querySelector('.ml-8, .ml-12');
      expect(replyElement).toBeInTheDocument();
    });
  });

  describe('CommentItem', () => {
    it('should display author name and avatar initials', () => {
      render(
        <CommentItem
          comment={mockComments[0]}
          currentUserId="user2"
          isReply={false}
          onReply={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('JD')).toBeInTheDocument(); // Avatar initials
    });

    it('should show Reply button on parent comments', () => {
      render(
        <CommentItem
          comment={mockComments[0]}
          currentUserId="user2"
          isReply={false}
          onReply={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      expect(screen.getByText('Reply')).toBeInTheDocument();
    });

    it('should NOT show Reply button on reply comments', () => {
      render(
        <CommentItem
          comment={mockComments[1]}
          currentUserId="user2"
          isReply={true}
          onReply={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      expect(screen.queryByText('Reply')).not.toBeInTheDocument();
    });

    it('should show Delete button only for comment owner', () => {
      // Render as owner
      const { rerender } = render(
        <CommentItem
          comment={mockComments[0]}
          currentUserId="user1"
          isReply={false}
          onReply={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      expect(screen.getByLabelText(/delete comment/i)).toBeInTheDocument();

      // Rerender as non-owner
      rerender(
        <CommentItem
          comment={mockComments[0]}
          currentUserId="user2"
          isReply={false}
          onReply={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      expect(screen.queryByLabelText(/delete comment/i)).not.toBeInTheDocument();
    });

    it('should display relative timestamp with time element', () => {
      const { container } = render(
        <CommentItem
          comment={mockComments[0]}
          currentUserId="user2"
          isReply={false}
          onReply={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      const timeElement = container.querySelector('time');
      expect(timeElement).toBeInTheDocument();
      expect(timeElement).toHaveAttribute('dateTime', '2024-01-01T10:00:00.000Z');
    });
  });
});
