import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Metadata pour la page de la carte interactive
 */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Carte Interactive des Incidents',
  description: 'Visualisez tous les incidents urbains signalés sur une carte interactive. Géolocalisation automatique, filtres avancés et validation communautaire en temps réel.',
  keywords: [
    'carte incidents',
    'géolocalisation',
    'incidents urbains',
    'carte interactive',
    'signalement',
  ],
  url: '/map',
  type: 'website',
});

