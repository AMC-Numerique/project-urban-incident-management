import { MetadataRoute } from 'next';

/**
 * Génération automatique du robots.txt
 * 
 * Configure les règles pour les crawlers des moteurs de recherche.
 * Autorise l'indexation des pages publiques et bloque les pages
 * protégées ou sensibles.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/map',
          '/incidents',
          '/incidents/*',
          '/login',
          '/register',
        ],
        disallow: [
          '/dashboard',
          '/api',
          '/_next',
          '/admin',
          '/private',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: [
          '/',
          '/map',
          '/incidents',
          '/incidents/*',
        ],
        disallow: [
          '/dashboard',
          '/api',
          '/_next',
          '/admin',
          '/private',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

