/**
 * Dashboard Landing Page
 * Main page for authenticated users
 * Placeholder for future dashboard content
 */

import { getCurrentUser } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/signin');
  }

  const displayName = user.firstName && user.lastName
    ? `${user.firstName} ${user.lastName}`
    : user.firstName || user.lastName || user.email.split('@')[0];

  return (
    <div className="container mx-auto px-4 py-8
                    sm:px-6
                    lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white
                       sm:text-4xl">
          Welcome to FrontHub, {displayName}!
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400
                      sm:text-xl">
          This is your dashboard. More features coming soon!
        </p>
      </div>
    </div>
  );
}
