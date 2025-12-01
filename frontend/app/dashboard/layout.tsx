import { Metadata } from 'next';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';

/**
 * Layout et metadata pour la page dashboard (agents/admins)
 * 
 * Cette page est protégée et ne doit pas être indexée.
 */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Tableau de Bord - Gestion des Incidents',
  description: 'Tableau de bord pour les agents et administrateurs. Statistiques en temps réel, gestion des incidents et assignation des tâches.',
  keywords: ['dashboard', 'statistiques', 'gestion incidents', 'administration'],
  url: '/dashboard',
  type: 'website',
  noindex: true, // Page protégée, ne pas indexer
  nofollow: true,
});

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

