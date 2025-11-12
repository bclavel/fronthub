/**
 * Meta tags utility for SEO and Open Graph
 * Generates metadata with global defaults and per-page overrides
 */

import { Metadata } from 'next';

/**
 * Global defaults for meta tags
 */
const DEFAULTS = {
  title: 'FrontHub - Internal Knowledge Platform',
  description: 'Centralized knowledge platform for Front-End developers to share and explore learning resources',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};

/**
 * Options for generating metadata
 */
export interface MetadataOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  pathname?: string;
}

/**
 * Generate metadata with defaults and overrides
 * Includes Open Graph tags for social sharing
 */
export function generateMetadata(options: MetadataOptions = {}): Metadata {
  const {
    title = DEFAULTS.title,
    description = DEFAULTS.description,
    keywords = [],
    pathname = '',
  } = options;

  const url = `${DEFAULTS.siteUrl}${pathname}`;

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords.join(', ') : undefined,
    openGraph: {
      title,
      description,
      type: 'website',
      url,
      siteName: 'FrontHub',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

/**
 * Generate metadata for dashboard page
 */
export function generateDashboardMetadata(): Metadata {
  return generateMetadata({
    title: 'Dashboard - FrontHub',
    description: 'Browse and manage your knowledge resources on FrontHub',
    keywords: ['dashboard', 'knowledge hub', 'internal content', 'resources'],
    pathname: '/dashboard',
  });
}

/**
 * Generate metadata for submit page
 */
export function generateSubmitMetadata(): Metadata {
  return generateMetadata({
    title: 'Submit Content - FrontHub',
    description: 'Share your knowledge by submitting presentations, PDFs, or links to FrontHub',
    keywords: ['submit', 'upload', 'share', 'contribute', 'content'],
    pathname: '/submit',
  });
}

/**
 * Generate metadata for explore page
 */
export function generateExploreMetadata(): Metadata {
  return generateMetadata({
    title: 'Explore - FrontHub',
    description: 'Discover and explore learning resources shared by the Front-End community',
    keywords: ['explore', 'discover', 'search', 'browse', 'resources'],
    pathname: '/explore',
  });
}

/**
 * Generate metadata for profile page
 */
export function generateProfileMetadata(userName?: string): Metadata {
  return generateMetadata({
    title: userName ? `${userName}'s Profile - FrontHub` : 'Profile - FrontHub',
    description: userName
      ? `View ${userName}'s profile, contributions, and shared resources on FrontHub`
      : 'View your profile and contributions on FrontHub',
    keywords: ['profile', 'user', 'contributions', 'activity'],
    pathname: '/profile',
  });
}

/**
 * Generate metadata for content detail page
 */
export function generateContentMetadata(
  contentTitle: string,
  contentDescription?: string,
  contentType?: string
): Metadata {
  return generateMetadata({
    title: `${contentTitle} - FrontHub`,
    description: contentDescription || `View ${contentTitle} on FrontHub`,
    keywords: [
      'content',
      'resource',
      contentType || 'knowledge',
      'learning',
      'documentation',
    ],
  });
}
