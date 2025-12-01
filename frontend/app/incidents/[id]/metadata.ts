import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Génère les metadata dynamiques pour une page d'incident
 * 
 * Note: Dans Next.js App Router, les metadata dynamiques doivent
 * être exportées depuis la page elle-même via generateMetadata.
 * Ce fichier sert de référence pour la structure.
 */
export function generateIncidentMetadata(incident: {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  address?: string;
}): Metadata {
  return generateSEOMetadata({
    title: `${incident.title} - Incident #${incident.id}`,
    description: `${incident.description.substring(0, 150)}${incident.description.length > 150 ? '...' : ''} | Statut: ${incident.status.replace(/_/g, ' ')} | Type: ${incident.type.replace(/_/g, ' ')}`,
    keywords: [
      'incident urbain',
      incident.type.toLowerCase().replace(/_/g, ' '),
      incident.status.toLowerCase().replace(/_/g, ' '),
      'signalement',
      incident.address || '',
    ].filter(Boolean),
    url: `/incidents/${incident.id}`,
    type: 'article',
  });
}

