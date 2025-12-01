/**
 * Utilitaires SEO pour la génération de metadata
 * 
 * Fournit des fonctions helper pour générer les metadata
 * optimisées pour chaque page du site.
 */

export interface SEOProps {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  nofollow?: boolean;
}

/**
 * Génère les metadata complètes pour une page
 * 
 * @param props - Propriétés SEO de la page
 * @returns Objet metadata compatible Next.js Metadata API
 */
export function generateMetadata(props: SEOProps) {
  const {
    title,
    description,
    keywords = [],
    image = '/logo.png',
    url,
    type = 'website',
    noindex = false,
    nofollow = false,
  } = props;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;
  const fullImage = image.startsWith('http') ? image : `${siteUrl}${image}`;

  const robots = [];
  if (noindex) robots.push('noindex');
  if (nofollow) robots.push('nofollow');
  if (robots.length === 0) robots.push('index', 'follow');

  return {
    title: {
      default: title,
      template: `%s | Plateforme de Gestion d'Incidents Urbains`,
    },
    description,
    keywords: keywords.length > 0 ? keywords.join(', ') : undefined,
    authors: [{ name: 'Teddy Establet' }],
    creator: 'Teddy Establet',
    publisher: 'AMC Numérique',
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: {
        index: !noindex,
        follow: !nofollow,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type,
      locale: 'fr_FR',
      url: fullUrl,
      siteName: "Plateforme de Gestion d'Incidents Urbains",
      title,
      description,
      images: [
        {
          url: fullImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [fullImage],
      creator: '@amcnumerique',
    },
    alternates: {
      canonical: fullUrl,
    },
    metadataBase: new URL(siteUrl),
  };
}

/**
 * Génère les structured data JSON-LD pour un incident
 * 
 * @param incident - Données de l'incident
 * @returns JSON-LD stringifié
 */
export function generateIncidentStructuredData(incident: {
  id: string;
  title: string;
  description: string;
  type: string;
  latitude: number;
  longitude: number;
  address?: string;
  createdAt: string;
  status: string;
}) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Report',
    '@id': `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/incidents/${incident.id}`,
    name: incident.title,
    description: incident.description,
    dateCreated: incident.createdAt,
    datePublished: incident.createdAt,
    reportNumber: incident.id,
    about: {
      '@type': 'Thing',
      name: incident.type.replace(/_/g, ' '),
    },
    location: {
      '@type': 'Place',
      name: incident.address || 'Localisation géographique',
      geo: {
        '@type': 'GeoCoordinates',
        latitude: incident.latitude,
        longitude: incident.longitude,
      },
    },
    status: {
      '@type': 'StatusEnumeration',
      name: incident.status.replace(/_/g, ' '),
    },
  });
}

/**
 * Génère les structured data JSON-LD pour l'organisation
 * 
 * @returns JSON-LD stringifié
 */
export function generateOrganizationStructuredData() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: "Plateforme de Gestion d'Incidents Urbains",
    description: 'Une solution moderne et collaborative pour signaler, suivre et résoudre les problèmes urbains en temps réel',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    logo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/logo.png`,
    sameAs: [
      'https://www.amcnumerique.fr',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Support technique',
      availableLanguage: 'French',
    },
  });
}

/**
 * Génère les structured data JSON-LD pour le site web
 * 
 * @returns JSON-LD stringifié
 */
export function generateWebSiteStructuredData() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: "Plateforme de Gestion d'Incidents Urbains",
    description: 'Une solution moderne et collaborative pour signaler, suivre et résoudre les problèmes urbains en temps réel',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/incidents?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  });
}

