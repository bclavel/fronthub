/**
 * Root Layout
 * Application-wide layout with SessionProvider and Navbar
 * Wraps all pages with authentication context
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { SessionProvider } from '@/components/providers/SessionProvider';
import { Navbar } from '@/components/nav/Navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FrontHub - Internal Knowledge Platform',
  description: 'Centralized knowledge platform for Front-End developers to share and explore learning resources',
};

/**
 * Root layout component
 * Provides SessionProvider for client-side session access
 * Includes Navbar for authenticated users
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
        </SessionProvider>
      </body>
    </html>
  );
}
