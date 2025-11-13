/**
 * Root Layout
 * Application-wide layout with SessionProvider and Navbar
 * Wraps all pages with authentication context
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { SessionProvider } from '@/components/providers/SessionProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Navbar } from '@/components/nav/Navbar';
import { AnalyticsProvider } from '@/components/analytics/AnalyticsProvider';
import { generateMetadata } from '@/lib/utils/meta-tags';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  ...generateMetadata(),
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

/**
 * Root layout component
 * Provides SessionProvider for client-side session access
 * Includes Navbar for authenticated users
 * Wraps with AnalyticsProvider for automatic page view tracking
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SessionProvider>
            <AnalyticsProvider>
              <Navbar />
              <main className="min-h-screen">
                {children}
              </main>
            </AnalyticsProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
