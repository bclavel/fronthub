/**
 * Theme Provider Component
 * Wraps the app with next-themes provider for dark/light mode support
 * Uses 'class' strategy to toggle the 'dark' class on the html element
 */

'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from 'next-themes';

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
