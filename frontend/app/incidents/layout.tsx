import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Layout et metadata pour la page de liste des incidents
 */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Liste des Incidents Urbains',
  description: 'Consultez la liste complète des incidents urbains signalés. Filtrez par type, statut, date et localisation. Recherche avancée et tri personnalisable.',
  keywords: [
    'liste incidents',
    'incidents urbains',
    'signalements',
    'filtres incidents',
    'recherche incidents',
  ],
  url: '/incidents',
  type: 'website',
});

export default function IncidentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

