/**
 * Meta tags utility tests
 * Tests metadata generation with defaults and overrides
 * @jest-environment node
 */

import {
  generateMetadata,
  generateDashboardMetadata,
  generateSubmitMetadata,
  generateExploreMetadata,
  generateProfileMetadata,
  generateContentMetadata,
} from '../meta-tags';

describe('Meta Tags Utility', () => {
  /**
   * Test 1: Generate default metadata
   */
  it('should generate default metadata', () => {
    const metadata = generateMetadata();

    expect(metadata.title).toBe('FrontHub - Internal Knowledge Platform');
    expect(metadata.description).toContain('knowledge platform');
    expect(metadata.openGraph).toBeDefined();
    expect(metadata.openGraph?.title).toBe('FrontHub - Internal Knowledge Platform');
    expect(metadata.openGraph?.type).toBe('website');
  });

  /**
   * Test 2: Generate metadata with custom title and description
   */
  it('should generate metadata with custom title and description', () => {
    const metadata = generateMetadata({
      title: 'Custom Title',
      description: 'Custom description',
    });

    expect(metadata.title).toBe('Custom Title');
    expect(metadata.description).toBe('Custom description');
    expect(metadata.openGraph?.title).toBe('Custom Title');
    expect(metadata.openGraph?.description).toBe('Custom description');
  });

  /**
   * Test 3: Generate metadata with keywords
   */
  it('should generate metadata with keywords', () => {
    const metadata = generateMetadata({
      keywords: ['test', 'keywords', 'seo'],
    });

    expect(metadata.keywords).toBe('test, keywords, seo');
  });

  /**
   * Test 4: Generate dashboard metadata
   */
  it('should generate dashboard metadata', () => {
    const metadata = generateDashboardMetadata();

    expect(metadata.title).toBe('Dashboard - FrontHub');
    expect(metadata.description).toContain('Browse and manage');
    expect(metadata.keywords).toContain('dashboard');
  });

  /**
   * Test 5: Generate submit metadata
   */
  it('should generate submit metadata', () => {
    const metadata = generateSubmitMetadata();

    expect(metadata.title).toBe('Submit Content - FrontHub');
    expect(metadata.description).toContain('Share your knowledge');
    expect(metadata.keywords).toContain('submit');
  });

  /**
   * Test 6: Generate explore metadata
   */
  it('should generate explore metadata', () => {
    const metadata = generateExploreMetadata();

    expect(metadata.title).toBe('Explore - FrontHub');
    expect(metadata.description).toContain('Discover and explore');
    expect(metadata.keywords).toContain('explore');
  });

  /**
   * Test 7: Generate profile metadata with username
   */
  it('should generate profile metadata with username', () => {
    const metadata = generateProfileMetadata('John Doe');

    expect(metadata.title).toBe("John Doe's Profile - FrontHub");
    expect(metadata.description).toContain("John Doe's profile");
  });

  /**
   * Test 8: Generate content metadata
   */
  it('should generate content metadata', () => {
    const metadata = generateContentMetadata(
      'Test Content',
      'Test description',
      'pdf'
    );

    expect(metadata.title).toBe('Test Content - FrontHub');
    expect(metadata.description).toBe('Test description');
    expect(metadata.keywords).toContain('pdf');
  });
});
