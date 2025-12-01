import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { ServiceWorkerRegistration } from './service-worker-registration'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'

const inter = Inter({ subsets: ['latin'] })

/**
 * Metadata par défaut pour le site
 * 
 * Utilise la fonction generateMetadata pour créer des metadata
 * complètes avec Open Graph, Twitter Card, etc.
 */
export const metadata: Metadata = generateSEOMetadata({
  title: "Plateforme de Gestion d'Incidents Urbains",
  description: 'Une solution moderne et collaborative pour signaler, suivre et résoudre les problèmes urbains en temps réel. Signalez des incidents, suivez leur résolution et participez à la validation communautaire.',
  keywords: [
    'incidents urbains',
    'signalement',
    'gestion municipale',
    'civic tech',
    'démocratie participative',
    'smart city',
    'nid de poule',
    'lampadaire',
    'dépôt sauvage',
  ],
  url: '/',
  type: 'website',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Providers>
          <ServiceWorkerRegistration />
          {children}
        </Providers>
      </body>
    </html>
  )
}

