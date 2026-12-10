import type { MetadataRoute } from 'next';
import { PUBLIC_PAGES } from '../lib/publicPagesContent';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://capstone-xi-henna.vercel.app';
  const staticRoutes = [
    '',
    '/student',
    '/teacher',
    '/research',
    '/training',
    '/login',
    '/register',
    '/student/assessment',
    '/student/progress',
    '/student/courses',
    '/student/preferences',
  ];
  const publicRoutes = Object.keys(PUBLIC_PAGES).map((k) => `/${k}`);

  return [...staticRoutes, ...publicRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : 0.7,
  }));
}
