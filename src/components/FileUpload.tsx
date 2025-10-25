/**
 * FileUpload Component
 * Simple file upload input with filename and size display
 * Accepts PPT, PPTX, and PDF files up to 50MB
 */

'use client';

import * as React from 'react';
import { X, Upload } from 'lucide-react';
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

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      onChange(file);
    };

    const handleClearFile = () => {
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
          aria-describedby={error ? 'file-upload-error' : undefined}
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

        {error && (
          <p className="mt-2 text-sm text-destructive
                        sm:text-base"
             id="file-upload-error"
             role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

FileUpload.displayName = 'FileUpload';

export { FileUpload };
