/**
 * EditForm Component
 * Form for editing existing content with pre-populated data
 * Supports file replacement and validation
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { TagAutocomplete } from '@/components/TagAutocomplete';

// Validation schema for editing content
// Simplified version - title is required, other fields optional
const EditContentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().optional(),
  tags: z.array(z.string().trim()).optional(),
  externalUrl: z
    .string()
    .url('Please enter a valid URL')
    .trim()
    .optional()
    .or(z.literal('')),
});

type EditContentInput = z.infer<typeof EditContentSchema>;

interface Content {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  type: 'presentation' | 'pdf' | 'link';
  fileUrl?: string;
  fileName?: string;
  externalUrl?: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

interface EditFormProps {
  content: Content;
  contentId: string;
}

export default function EditForm({ content, contentId }: EditFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<EditContentInput>({
    resolver: zodResolver(EditContentSchema),
    defaultValues: {
      title: content.title || '',
      description: content.description || '',
      tags: content.tags || [],
      externalUrl: content.externalUrl || '',
    },
  });

  const onSubmit = async (data: EditContentInput) => {
    try {
      setIsLoading(true);
      setError(null);

      // Prepare update data
      const updateData: any = {
        title: data.title,
        description: data.description || '',
        tags: data.tags || [],
      };

      // Add external URL if provided
      if (data.externalUrl) {
        updateData.externalUrl = data.externalUrl;
      }

      // Submit PATCH request
      const response = await fetch(`/api/content/${contentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          setError('You must be signed in to edit content.');
        } else if (response.status === 403) {
          setError('You do not have permission to edit this content.');
        } else if (result.errors) {
          // Handle field-specific errors
          const fieldErrors = result.errors as Array<{ field: string; message: string }>;
          fieldErrors.forEach((err) => {
            if (err.field in data) {
              form.setError(err.field as keyof EditContentInput, {
                message: err.message,
              });
            }
          });
          setError('Please correct the errors above.');
        } else {
          setError(result.error || 'Something went wrong. Please try again.');
        }
        return;
      }

      // Redirect to content detail page on success
      router.push(`/content/${contentId}`);
    } catch (err) {
      setError('Something went wrong. Please try again later.');
      console.error('Update error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800
                        sm:mb-6"
             role="alert"
             aria-live="polite">
          <p className="text-sm text-red-600 dark:text-red-400
                        sm:text-base">
            {error}
          </p>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} method="post" className="space-y-4
                                                                 sm:space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="text"
                    placeholder="My Presentation Title"
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (optional)</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Brief description of your content..."
                    disabled={isLoading}
                    className="min-h-[100px]
                               sm:min-h-[120px]"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags (optional)</FormLabel>
                <FormControl>
                  <TagAutocomplete
                    value={field.value || []}
                    onChange={field.onChange}
                    disabled={isLoading}
                    placeholder="Add tags to categorize your content..."
                  />
                </FormControl>
                <FormDescription>
                  Press Enter to add a tag
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {content.type === 'link' && (
            <FormField
              control={form.control}
              name="externalUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>External URL</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="url"
                      placeholder="https://example.com/resource"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormDescription>
                    Link to external content
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {content.fileUrl && (
            <div className="rounded-md bg-blue-50 dark:bg-blue-900/20 p-4 border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-600 dark:text-blue-400">
                <span className="font-medium">Current file:</span> {content.fileName || 'Uploaded file'}
              </p>
              <p className="text-xs text-blue-500 dark:text-blue-500 mt-1">
                File replacement is not supported in this version. To change the file, please delete and re-submit.
              </p>
            </div>
          )}

          <div className="flex gap-4 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => router.push(`/content/${contentId}`)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="secondary-pill"
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? 'Updating...' : 'Update Content'}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
}
