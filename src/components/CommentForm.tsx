/**
 * CommentForm Component
 * Form for creating new comments or replies with validation
 * Supports React Hook Form + Zod validation, character counter, and keyboard shortcuts
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { CommentCreateSchema, CommentCreateInput } from '@/lib/validations/comment';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface CommentFormProps {
  contentId: string;
  parentId?: string;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function CommentForm({
  contentId,
  parentId,
  onSuccess,
  onCancel,
}: CommentFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize form with React Hook Form and Zod validation
  const form = useForm<CommentCreateInput>({
    resolver: zodResolver(CommentCreateSchema),
    defaultValues: {
      text: '',
      parentId: parentId || undefined,
    },
  });

  // Watch text field for character counter
  const textValue = form.watch('text');
  const characterCount = textValue.length;

  // Handle form submission
  const onSubmit = async (data: CommentCreateInput) => {
    try {
      setIsSubmitting(true);
      setError(null);

      const response = await fetch(`/api/content/${contentId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to post comment');
      }

      // Clear form on success
      form.reset();

      // Refresh to show new comment
      router.refresh();

      // Call success callback
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsSubmitting(false);
    }
  };

  // Handle keyboard shortcuts (Ctrl/Cmd+Enter to submit)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      form.handleSubmit(onSubmit)();
    }
  };

  const isReply = !!parentId;
  const labelText = isReply ? 'Reply to comment' : 'Add a comment';

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <FormField
          control={form.control}
          name="text"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{labelText}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={
                    isReply
                      ? 'Write your reply...'
                      : 'Share your thoughts...'
                  }
                  className="min-h-[100px] resize-none"
                  disabled={isSubmitting}
                  onKeyDown={handleKeyDown}
                  {...field}
                />
              </FormControl>
              <div className="flex items-center justify-between">
                <FormMessage />
                <span
                  className={`text-xs ${
                    characterCount > 1000
                      ? 'text-destructive font-medium'
                      : 'text-muted-foreground'
                  }`}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {characterCount}/1000
                </span>
              </div>
            </FormItem>
          )}
        />

        {/* Error display */}
        {error && (
          <div
            className="rounded-md bg-destructive/15 p-3 text-sm text-destructive"
            role="alert"
            aria-live="assertive"
          >
            <p className="font-medium">Error</p>
            <p>{error}</p>
          </div>
        )}

        {/* Form actions */}
        <div className="flex items-center gap-2 justify-end">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={isSubmitting || characterCount === 0 || characterCount > 1000}
          >
            {isSubmitting && (
              <Loader2
                className="mr-2 h-4 w-4 animate-spin"
                aria-hidden="true"
              />
            )}
            {isSubmitting ? 'Posting...' : isReply ? 'Post Reply' : 'Post Comment'}
          </Button>
        </div>

        {/* Keyboard shortcut hint */}
        <p className="text-xs text-muted-foreground">
          Tip: Press{' '}
          <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-muted border border-border rounded">
            {typeof navigator !== 'undefined' && navigator.platform.includes('Mac') ? 'Cmd' : 'Ctrl'}
          </kbd>
          {' + '}
          <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-muted border border-border rounded">
            Enter
          </kbd>
          {' '}to submit
        </p>
      </form>
    </Form>
  );
}
