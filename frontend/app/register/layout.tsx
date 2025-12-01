import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Layout et metadata pour la page d'inscription
 * 
 * Cette page ne doit pas être indexée car elle est destinée
 * aux utilisateurs authentifiés uniquement.
 */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Inscription - Plateforme de Gestion d\'Incidents Urbains',
  description: 'Créez votre compte pour signaler des incidents, suivre leur résolution et participer à la validation communautaire.',
  keywords: ['inscription', 'créer compte', 'register'],
  url: '/register',
  type: 'website',
  noindex: true,
  nofollow: true,
});

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

