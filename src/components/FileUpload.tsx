/**
 * FileUpload Component
 * Simple file upload input with filename and size display
 * Accepts PPT, PPTX, and PDF files up to 50MB
 * Enhanced with client-side validation for Feature #9
 */

'use client';

import * as React from 'react';
import { X, Upload, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface FileUploadProps {
  value?: File;
  onChange: (file: File | undefined) => void;
  disabled?: boolean;
  error?: string;
  accept?: string;
}

const FileUpload = React.forwardRef<HTMLInputElement, FileUploadProps>(
  ({ value, onChange, disabled, error, accept = '.ppt,.pptx,.pdf' }, ref) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [validationError, setValidationError] = React.useState<string | null>(null);

    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
    const ALLOWED_TYPES = [
      'application/pdf',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    const ALLOWED_EXTENSIONS = ['.pdf', '.ppt', '.pptx'];

    /**
     * Validate file type and size before accepting
     * Provides immediate feedback to user
     */
    const validateFile = (file: File): string | null => {
      // Check file extension
      const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;
      if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
        return 'File type must be PPT, PPTX, or PDF';
      }

      // Check MIME type
      if (!ALLOWED_TYPES.includes(file.type)) {
        return 'File type must be PPT, PPTX, or PDF';
      }

      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        return 'File size must not exceed 50MB';
      }

      return null; // Valid file
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      // Clear previous validation error
      setValidationError(null);

      if (file) {
        // Validate file before accepting
        const error = validateFile(file);
        if (error) {
          setValidationError(error);
          onChange(undefined);
          // Clear the input
          if (inputRef.current) {
            inputRef.current.value = '';
          }
          return;
        }
      }

      onChange(file);
    };

    const handleClearFile = () => {
      setValidationError(null);
      onChange(undefined);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    };

    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    // Combine validation error with external error
    const displayError = validationError || error;

    return (
      <div className="w-full">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={disabled}
          className="sr-only"
          id="file-upload"
          aria-describedby={displayError ? 'file-upload-error' : undefined}
        />

        <div className="flex flex-col gap-2
                        sm:gap-3">
          {!value ? (
            <label htmlFor="file-upload">
              <Button
                type="button"
                variant="outline"
                className="w-full cursor-pointer
                           sm:w-auto"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                asChild
              >
                <span>
                  <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
                  Choose File
                </span>
              </Button>
            </label>
          ) : (
            <div className="flex items-center justify-between rounded-md border border-input bg-background p-3
                            sm:p-4">
              <div className="flex flex-col gap-1 overflow-hidden
                              sm:gap-1.5">
                <p className="truncate text-sm font-medium text-foreground
                               sm:text-base">
                  {value.name}
                </p>
                <p className="text-xs text-muted-foreground
                               sm:text-sm">
                  {formatFileSize(value.size)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleClearFile}
                disabled={disabled}
                aria-label="Clear file selection"
                className="ml-2 flex-shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>

        {displayError && (
          <div className="mt-2 flex items-start gap-2 p-3 rounded-md bg-destructive/10 border border-destructive/20
                          sm:mt-3"
               id="file-upload-error"
               role="alert"
               aria-live="polite">
            <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5
                                   sm:h-5 sm:w-5"
                         aria-hidden="true" />
            <p className="text-sm text-destructive flex-1
                          sm:text-base">
              {displayError}
            </p>
          </div>
        )}

        <p className="mt-2 text-xs text-muted-foreground
                      sm:text-sm">
          PPT, PPTX, or PDF files (max 50MB)
        </p>
      </div>
    );
  }
);

FileUpload.displayName = 'FileUpload';

export { FileUpload };
