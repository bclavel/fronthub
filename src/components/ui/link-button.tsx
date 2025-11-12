/**
 * LinkButton component
 * A Link component styled as a Button
 * Avoids issues with asChild pattern in Next.js 14
 * Updated for Next.js 15 with proper anchor element types
 */

'use client';

import Link from 'next/link';
import { type VariantProps } from 'class-variance-authority';
import { buttonVariants } from './button';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

interface LinkButtonProps
  extends Omit<ComponentProps<typeof Link>, 'className'>,
    VariantProps<typeof buttonVariants> {
  className?: string;
}

export function LinkButton({
  href,
  className,
  variant,
  size,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
