/**
 * Dynamic sitemap generator for Next.js
 * Generates sitemap.xml with all public content and static routes
 */

import { MetadataRoute } from 'next';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/**
 * Generate sitemap entries for all routes
 * Includes static pages and dynamic content pages
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    // Connect to database
    await connectDB();

    // Fetch all content for dynamic routes
    const contents = await Content.find({})
      .select('_id title type updatedAt submittedAt')
      .lean();

    // Static routes with their priorities and change frequencies
    const staticRoutes: MetadataRoute.Sitemap = [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1.0,
      },
      {
        url: `${baseUrl}/dashboard`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/explore`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/submit`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.7,
      },
      {
        url: `${baseUrl}/profile`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      },
    ];

    // Dynamic content routes
    const contentRoutes: MetadataRoute.Sitemap = contents.map((content) => ({
      url: `${baseUrl}/content/${content._id.toString()}`,
      lastModified: content.updatedAt || content.submittedAt || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    // Combine all routes
    return [...staticRoutes, ...contentRoutes];
  } catch (error) {
    console.error('Error generating sitemap:', error);

    // Return minimal sitemap with static routes only if database connection fails
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1.0,
      },
      {
        url: `${baseUrl}/dashboard`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/explore`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
    ];
  }
}
