import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Metadata pour la page de création d'incident
 * 
 * Cette page peut être indexée car elle est accessible
 * aux utilisateurs anonymes également.
 */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Déclarer un Nouvel Incident',
  description: 'Signalez facilement un problème urbain : nid-de-poule, lampadaire cassé, tag, dépôt sauvage, etc. Géolocalisation automatique et photos optionnelles.',
  keywords: [
    'déclarer incident',
    'signaler problème',
    'incident urbain',
    'signalement',
    'créer incident',
  ],
  url: '/incidents/new',
  type: 'website',
});

