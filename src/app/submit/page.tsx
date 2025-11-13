/**
 * Content Submission Form Page
 * Allows authenticated users to submit presentations, PDFs, or external links
 * with metadata (title, description, tags)
 * Enhanced with loading spinner for Feature #9
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { ContentSubmissionSchema, type ContentSubmissionInput } from '@/lib/validations/content';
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
import { FileUpload } from '@/components/FileUpload';
import { TagAutocomplete } from '@/components/TagAutocomplete';

export default function SubmitPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ContentSubmissionInput>({
    resolver: zodResolver(ContentSubmissionSchema),
    defaultValues: {
      title: '',
      description: '',
      file: undefined,
      externalUrl: '',
      tags: [],
    },
  });

  const onSubmit = async (data: ContentSubmissionInput) => {
    try {
      setIsLoading(true);
      setError(null);

      // Create FormData for file upload
      const formData = new FormData();

      if (data.title) {
        formData.append('title', data.title);
      }

      if (data.description) {
        formData.append('description', data.description);
      }

      if (data.file) {
        formData.append('file', data.file);
      } else if (data.externalUrl) {
        formData.append('externalUrl', data.externalUrl);
      }

      if (data.tags && data.tags.length > 0) {
        formData.append('tags', JSON.stringify(data.tags));
      }

      const response = await fetch('/api/content/submit', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          setError('You must be signed in to submit content.');
        } else if (result.errors) {
          // Handle field-specific errors
          const fieldErrors = result.errors as Array<{ field: string; message: string }>;
          fieldErrors.forEach((err) => {
            if (err.field in data) {
              form.setError(err.field as keyof ContentSubmissionInput, {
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

      // Redirect to success page with content ID
      router.push(`/submit/success?id=${result.data.id}`);
    } catch (err) {
      setError('Something went wrong. Please try again later.');
      console.error('Submission error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8
                    sm:px-6 sm:py-12
                    lg:py-16">
      <div className="mb-6 text-center
                      sm:mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white
                       sm:text-3xl">
          Submit Content
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400
                      sm:mt-3 sm:text-base">
          Share your presentations, PDFs, or external links with the team
        </p>
      </div>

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
                <FormLabel>Title (optional)</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="text"
                    placeholder="My Presentation Title"
                    disabled={isLoading}
                  />
                </FormControl>
                <FormDescription>
                  If left empty, the filename will be used
                </FormDescription>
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
            name="file"
            render={({ field: { value, onChange, ...field } }) => (
              <FormItem>
                <FormLabel>Upload File</FormLabel>
                <FormControl>
                  <FileUpload
                    {...field}
                    value={value}
                    onChange={onChange}
                    disabled={isLoading}
                    accept=".ppt,.pptx,.pdf"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase
                            sm:text-sm">
              <span className="bg-background px-2 text-muted-foreground">
                Or
              </span>
            </div>
          </div>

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
                  Link to external content (if not uploading a file)
                </FormDescription>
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

          <Button
            type="submit"
            variant="secondary-pill"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Uploading...
              </>
            ) : (
              'Submit Content'
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
