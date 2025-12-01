import { MetadataRoute } from 'next';

/**
 * Génération automatique du sitemap.xml
 * 
 * Next.js génère automatiquement le sitemap à partir de ce fichier.
 * Les URLs sont générées dynamiquement pour inclure toutes les pages
 * accessibles publiquement.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  // Pages statiques
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/map`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/incidents`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/incidents/new`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
  ];

  // Récupérer les incidents depuis l'API pour générer les URLs dynamiques
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const response = await fetch(`${apiUrl}/incidents?limit=1000`, {
      next: { revalidate: 3600 }, // Cache pendant 1 heure
      headers: {
        'Accept': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      const incidents = data.data?.incidents || [];

      const incidentPages: MetadataRoute.Sitemap = incidents.map((incident: any) => ({
        url: `${baseUrl}/incidents/${incident.id}`,
        lastModified: new Date(incident.updatedAt || incident.createdAt),
        changeFrequency: 'daily' as const,
        priority: 0.7,
      }));

      return [...staticPages, ...incidentPages];
    }
  } catch (error) {
    // En cas d'erreur, retourner seulement les pages statiques
    console.error('Erreur lors de la génération du sitemap:', error);
  }

  return staticPages;
}

