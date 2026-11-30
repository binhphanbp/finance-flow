import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/data/site';
import { BLOG_POSTS } from '@/data/posts';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ['', '/about', '/pricing', '/tokens', '/blog', '/contact'].map(
    (route) => ({
      url: `${SITE_CONFIG.url}${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.8,
    })
  );

  const blogRoutes = BLOG_POSTS.map((post) => ({
    url: `${SITE_CONFIG.url}/blog/${post.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...blogRoutes];
}
