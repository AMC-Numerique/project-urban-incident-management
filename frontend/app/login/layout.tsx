import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Layout et metadata pour la page de connexion
 * 
 * Cette page ne doit pas être indexée car elle est destinée
 * aux utilisateurs authentifiés uniquement.
 */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Connexion - Plateforme de Gestion d\'Incidents Urbains',
  description: 'Connectez-vous à votre compte pour accéder à vos incidents, suivre leur évolution et participer à la validation communautaire.',
  keywords: ['connexion', 'authentification', 'login'],
  url: '/login',
  type: 'website',
  noindex: true,
  nofollow: true,
});

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

