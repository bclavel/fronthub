/**
 * Admin Layout Wrapper
 * Provides consistent structure for admin pages with role verification
 * Redirects non-admin users to home page
 */

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { BarChart3 } from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

/**
 * Admin Layout Component
 * Verifies admin role and provides consistent page structure
 */
export default async function AdminLayout({ children }: AdminLayoutProps) {
  // Verify user authentication and admin role
  const user = await getCurrentUser();

  if (!user) {
    // Redirect unauthenticated users to home
    redirect('/?error=unauthorized');
  }

  if (user.role !== 'admin') {
    // Redirect non-admin users to home
    redirect('/?error=forbidden');
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Admin Header */}
      <header className="border-b bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 py-4
                        sm:px-6 sm:py-5
                        lg:px-8">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-primary
                                 sm:h-7 sm:w-7"
                       aria-hidden="true" />
            <div>
              <h1 className="text-xl font-bold text-foreground
                           sm:text-2xl">
                Admin Dashboard
              </h1>
              <p className="text-xs text-muted-foreground
                          sm:text-sm">
                Platform analytics and insights
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6
                       sm:px-6 sm:py-8
                       lg:px-8 lg:py-10">
        {children}
      </main>
    </div>
  );
}
