import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata, generateIncidentMetadata } from '@/lib/seo';
import api from '@/lib/api';

/**
 * Génère les metadata dynamiques pour une page d'incident
 * 
 * Next.js App Router permet de générer des metadata dynamiques
 * via cette fonction exportée depuis la page.
 * 
 * Note: Cette fonction sera utilisée dans la page [id]/page.tsx
 * via l'export generateMetadata.
 */
export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const response = await fetch(`${apiUrl}/incidents/${params.id}`, {
      next: { revalidate: 3600 }, // Cache pendant 1 heure
    });

    if (response.ok) {
      const data = await response.json();
      const incident = data.data;

      return generateIncidentMetadata({
        id: incident.id,
        title: incident.title,
        description: incident.description,
        type: incident.type,
        status: incident.status,
        address: incident.address,
      });
    }
  } catch (error) {
    console.error('Erreur lors de la récupération des metadata:', error);
  }

  // Fallback si l'incident n'est pas trouvé
  return generateSEOMetadata({
    title: 'Incident Introuvable',
    description: 'L\'incident demandé n\'a pas été trouvé.',
    url: `/incidents/${params.id}`,
    noindex: true,
  });
}

