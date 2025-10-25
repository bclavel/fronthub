/**
 * Authentication Layout
 * Provides centered card layout for sign-in and sign-up pages
 * Responsive design with full-width on mobile and centered card on larger screens
 */

import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4
                    sm:px-6
                    lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8
                        sm:p-10">
          {children}
        </div>
      </div>
    </div>
  );
}
