/**
 * LinkButton component
 * A Link component styled as a Button
 * Avoids issues with asChild pattern in Next.js 14
 */

'use client';

import Link from 'next/link';
import { buttonVariants, type ButtonProps } from './button';
import { cn } from '@/lib/utils';

interface LinkButtonProps extends Omit<ButtonProps, 'asChild'> {
  href: string;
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
