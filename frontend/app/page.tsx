'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  MapIcon,
  PlusIcon,
  CheckIcon,
  ChartIcon,
  SearchIcon,
  ChatIcon,
  UsersIcon,
  BellIcon,
  DeviceMobileIcon,
  SettingsIcon,
  DatabaseIcon,
  CodeIcon,
  CheckCircleIcon,
  XCircleIcon,
  TrendingUpIcon,
  ShieldCheckIcon,
} from '@/components/Icons';
import StructuredData from '@/components/StructuredData';
import {
  generateOrganizationStructuredData,
  generateWebSiteStructuredData,
} from '@/lib/seo';
import { playSound } from '@/lib/sounds';

/**
 * Landing page complète du projet
 * 
 * Présente le principe du projet, les technologies utilisées,
 * les fonctionnalités principales et invite à découvrir la plateforme.
 */
export default function LandingPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

      const handleDiscover = () => {
        playSound.click()
        router.push('/map');
      };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-50 to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  // Structured data pour la page d'accueil
  const structuredData = [
    JSON.parse(generateOrganizationStructuredData()),
    JSON.parse(generateWebSiteStructuredData()),
  ];

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50">
        {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            {/* Logo */}
            <div className="flex justify-center mb-2">
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-center justify-center">
                <img
                  src="/logo.png"
                  alt="Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    if (target.nextElementSibling) {
                      (target.nextElementSibling as HTMLElement).style.display = 'flex';
                    }
                  }}
                />
                <div className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl flex items-center justify-center shadow-2xl hidden">
                  <MapIcon className="w-32 h-32 sm:w-40 sm:h-40 text-white" />
                </div>
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6 animate-fade-in">
              Plateforme de Gestion
              <br />
              <span className="bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                d'Incidents Urbains
              </span>
            </h1>

            <p className="text-xl sm:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto animate-fade-in">
              Une solution moderne et collaborative pour signaler, suivre et résoudre
              les problèmes urbains en temps réel
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in">
              <button
                onClick={handleDiscover}
                className="px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-glow hover:from-primary-700 hover:to-primary-800 transition-all duration-300 transform hover:scale-105 text-lg flex items-center justify-center gap-2"
              >
                <MapIcon className="w-5 h-5" />
                Découvrir le projet
              </button>
              <Link
                href="/login"
                onClick={() => playSound.click()}
                className="px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl shadow-md hover:shadow-lg border-2 border-primary-200 hover:border-primary-300 transition-all duration-300 text-lg"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </div>

        {/* Décoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Section À propos */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Le Principe du Projet
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-primary-700 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Une plateforme collaborative pour améliorer la ville
              </h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Notre plateforme permet aux citoyens de signaler facilement les problèmes urbains
                qu'ils rencontrent au quotidien : nids-de-poule, lampadaires cassés, tags, dépôts
                sauvages, et bien plus encore.
              </p>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Grâce à un système de <strong>validation communautaire intelligent (Crowd Checking)</strong>, la
                communauté peut confirmer ou infirmer les incidents signalés, permettant d'améliorer
                la qualité des signalements et de prioriser les interventions. Le système détecte
                automatiquement les doublons et ajuste la priorité en temps réel.
              </p>
              <p className="text-gray-600 mb-4 leading-relaxed">
                <strong>Authentification optionnelle</strong> : vous pouvez déclarer et suivre des incidents
                sans créer de compte grâce à un système de tokens anonymes sécurisés. Vos incidents
                peuvent être liés à votre compte si vous vous inscrivez ultérieurement.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Les équipes municipales peuvent suivre, assigner et gérer efficacement les incidents,
                avec un tableau de bord en temps réel, des statistiques détaillées et des mises à jour
                instantanées via WebSockets.
              </p>
            </div>

            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-8 shadow-lg">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                    <DeviceMobileIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Signalement simple</h4>
                    <p className="text-gray-600 text-sm">
                      Déclarez un incident en quelques clics, avec ou sans compte utilisateur.
                      Géolocalisation automatique et interface intuitive avec retours sonores.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                    <CheckIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Validation communautaire</h4>
                    <p className="text-gray-600 text-sm">
                      La communauté confirme ou infirme les incidents pour améliorer leur qualité
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                    <ChartIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Suivi en temps réel</h4>
                    <p className="text-gray-600 text-sm">
                      Tableau de bord interactif avec statistiques et mises à jour instantanées
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                    <SearchIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Détection de doublons</h4>
                    <p className="text-gray-600 text-sm">
                      Système intelligent détectant automatiquement les incidents similaires par
                      géolocalisation et analyse textuelle. Suggestions de fusion automatiques.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                    <ShieldCheckIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Authentification optionnelle</h4>
                    <p className="text-gray-600 text-sm">
                      Utilisez la plateforme sans compte grâce aux tokens anonymes sécurisés.
                      Vos incidents peuvent être liés à votre compte ultérieurement.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Technologies */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-primary-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Technologies de Développement
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-primary-700 mx-auto rounded-full"></div>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              Une stack moderne et performante pour une expérience utilisateur optimale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Backend */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-4 text-white">
                  <SettingsIcon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Backend</h3>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Node.js</strong> + <strong>Express</strong>
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>TypeScript</strong> pour la sécurité des types
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Prisma</strong> ORM avec <strong>PostgreSQL</strong>
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Socket.IO</strong> pour WebSockets
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>JWT</strong> pour l'authentification
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Zod</strong> pour la validation
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Winston</strong> pour les logs
                </li>
              </ul>
            </div>

            {/* Frontend */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-4 text-white">
                  <CodeIcon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Frontend</h3>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Next.js 14</strong> (App Router)
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>React</strong> + <strong>TypeScript</strong>
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>TailwindCSS</strong> pour le design
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>React Query</strong> pour la gestion d'état
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Leaflet</strong> pour les cartes interactives
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Service Worker</strong> + <strong>IndexedDB</strong> (offline-first)
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Socket.IO Client</strong> pour le temps réel
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Web Audio API</strong> pour les retours sonores
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>SEO optimisé</strong> avec structured data
                </li>
              </ul>
            </div>

            {/* Infrastructure */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-4 text-white">
                  <DatabaseIcon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Infrastructure</h3>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Docker</strong> + <strong>Docker Compose</strong>
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>PostgreSQL</strong> base de données
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Jest</strong> pour les tests backend
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Playwright</strong> pour les tests E2E
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>GitHub Actions</strong> pour CI/CD
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  Architecture <strong>DDD lightweight</strong>
                </li>
                <li className="flex items-center">
                  <span className="text-primary-600 mr-2">•</span>
                  <strong>Rate limiting</strong> et sécurité
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section Fonctionnalités */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Fonctionnalités Principales
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-primary-700 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: MapIcon,
                title: 'Carte Interactive',
                description: 'Visualisez tous les incidents sur une carte interactive avec géolocalisation automatique',
                color: 'text-blue-600',
              },
              {
                icon: PlusIcon,
                title: 'Déclaration d\'Incidents',
                description: 'Signalez facilement un problème urbain avec photos et localisation précise',
                color: 'text-green-600',
              },
              {
                icon: CheckIcon,
                title: 'Validation Communautaire',
                description: 'Système intelligent permettant à la communauté de confirmer ou infirmer les incidents',
                color: 'text-primary-600',
              },
              {
                icon: ChartIcon,
                title: 'Tableau de Bord',
                description: 'Statistiques en temps réel, répartition par type et zone, temps de résolution moyen',
                color: 'text-purple-600',
              },
              {
                icon: SearchIcon,
                title: 'Recherche Avancée',
                description: 'Filtres par statut, type, date, zone géographique avec recherche textuelle',
                color: 'text-orange-600',
              },
              {
                icon: ChatIcon,
                title: 'Commentaires',
                description: 'Commentaires publics et internes pour suivre l\'évolution des incidents',
                color: 'text-indigo-600',
              },
              {
                icon: UsersIcon,
                title: 'Gestion d\'Équipe',
                description: 'Assignation d\'incidents aux agents, suivi des statuts et historique complet',
                color: 'text-teal-600',
              },
              {
                icon: BellIcon,
                title: 'Notifications Temps Réel',
                description: 'Mises à jour instantanées via WebSockets pour une expérience fluide',
                color: 'text-yellow-600',
              },
              {
                icon: DeviceMobileIcon,
                title: 'Mode Offline',
                description: 'Fonctionnement hors ligne avec synchronisation automatique lors de la reconnexion',
                color: 'text-pink-600',
              },
              {
                icon: ShieldCheckIcon,
                title: 'Authentification Optionnelle',
                description: 'Utilisez la plateforme sans compte grâce aux tokens anonymes sécurisés',
                color: 'text-cyan-600',
              },
              {
                icon: BellIcon,
                title: 'Retours Sonores',
                description: 'Système de sons interactifs pour améliorer l\'expérience utilisateur (Web Audio API)',
                color: 'text-amber-600',
              },
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div
                  key={index}
                  className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
                >
                  <div className={`mb-4 ${feature.color}`}>
                    <IconComponent className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section Validation Communautaire */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Validation Communautaire Intelligente
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-primary-700 mx-auto rounded-full"></div>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              Un système innovant permettant d'améliorer la qualité des signalements grâce à la
              participation de la communauté
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-white">
                  <CheckCircleIcon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Confirmation</h4>
                  <p className="text-gray-600">
                    Les utilisateurs peuvent confirmer un incident s'ils ont constaté le problème
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center text-white">
                  <XCircleIcon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Infirmation</h4>
                  <p className="text-gray-600">
                    Les utilisateurs peuvent infirmer un incident si le problème n'existe pas ou plus
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                  <TrendingUpIcon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Priorité Automatique</h4>
                  <p className="text-gray-600">
                    La priorité est calculée automatiquement : +1 pour chaque confirmation, -1 pour
                    chaque infirmation
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                  <SearchIcon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Détection de Doublons</h4>
                  <p className="text-gray-600">
                    Le système détecte automatiquement les incidents similaires par géolocalisation
                    et similarité textuelle
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-xl">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Règles Métier</h3>
              <div className="space-y-4">
                <div className="border-l-4 border-primary-500 pl-4">
                  <h4 className="font-semibold text-gray-900 mb-1">Seuil de Vérification</h4>
                  <p className="text-gray-600 text-sm">
                    À partir de 5 confirmations, l'incident passe automatiquement en statut
                    "À vérifier"
                  </p>
                </div>
                <div className="border-l-4 border-red-500 pl-4">
                  <h4 className="font-semibold text-gray-900 mb-1">Seuil de Revalidation</h4>
                  <p className="text-gray-600 text-sm">
                    Si un incident atteint -3 infirmations, il nécessite une revalidation
                  </p>
                </div>
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold text-gray-900 mb-1">Un Vote par Utilisateur</h4>
                  <p className="text-gray-600 text-sm">
                    Chaque utilisateur ne peut valider un incident qu'une seule fois, mais peut
                    modifier son vote
                  </p>
                </div>
                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-semibold text-gray-900 mb-1">Support Anonyme</h4>
                  <p className="text-gray-600 text-sm">
                    Les utilisateurs non connectés peuvent valider avec un token anonyme unique (UUID v4).
                    Les incidents anonymes peuvent être liés à un compte ultérieurement.
                  </p>
                </div>
                <div className="border-l-4 border-purple-500 pl-4">
                  <h4 className="font-semibold text-gray-900 mb-1">Détection Intelligente</h4>
                  <p className="text-gray-600 text-sm">
                    Algorithme de détection de doublons basé sur la distance géographique (rayon de 100m)
                    et la similarité textuelle (cosine similarity). Suggestions de fusion automatiques.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Expérience Utilisateur */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Expérience Utilisateur Moderne
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-primary-700 mx-auto rounded-full"></div>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              Une interface soignée avec des retours visuels et sonores pour une expérience optimale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-primary-50 to-white rounded-xl p-6 shadow-md border border-primary-100">
              <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center mb-4">
                <BellIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Retours Sonores</h3>
              <p className="text-gray-600 text-sm mb-3">
                Système de sons interactifs générés avec Web Audio API pour chaque action :
              </p>
              <ul className="text-gray-600 text-sm space-y-1">
                <li>• Sons de clics et interactions</li>
                <li>• Confirmations de succès</li>
                <li>• Alertes d'erreurs</li>
                <li>• Notifications importantes</li>
                <li>• Validation d'incidents (accord musical)</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl p-6 shadow-md border border-blue-100">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                <SearchIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">SEO Optimisé</h3>
              <p className="text-gray-600 text-sm mb-3">
                Optimisation complète pour les moteurs de recherche :
              </p>
              <ul className="text-gray-600 text-sm space-y-1">
                <li>• Meta tags dynamiques</li>
                <li>• Open Graph et Twitter Cards</li>
                <li>• Structured data JSON-LD</li>
                <li>• Sitemap.xml dynamique</li>
                <li>• Robots.txt configuré</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-white rounded-xl p-6 shadow-md border border-green-100">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                <DeviceMobileIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Design Responsive</h3>
              <p className="text-gray-600 text-sm mb-3">
                Interface adaptée à tous les appareils :
              </p>
              <ul className="text-gray-600 text-sm space-y-1">
                <li>• Mobile-first design</li>
                <li>• Navigation tactile optimisée</li>
                <li>• Cartes interactives adaptatives</li>
                <li>• Menus déroulants intuitifs</li>
                <li>• Animations fluides</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Prêt à découvrir la plateforme ?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Explorez la carte interactive et découvrez comment signaler et suivre les incidents
            urbains en temps réel
          </p>
          <button
            onClick={handleDiscover}
            className="px-10 py-5 bg-white text-primary-600 font-bold rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 text-lg flex items-center justify-center gap-2 mx-auto"
          >
            <MapIcon className="w-6 h-6" />
            Découvrir le projet
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-white font-bold text-lg mb-4">Plateforme d'Incidents Urbains</h3>
              <p className="text-gray-400">
                Une solution moderne et collaborative pour améliorer la qualité de vie urbaine
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold text-lg mb-4">Navigation</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/map" className="hover:text-primary-400 transition-colors">
                    Carte des incidents
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-primary-400 transition-colors">
                    Connexion
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-primary-400 transition-colors">
                    Inscription
                  </Link>
                </li>
                <li>
                  <Link href="/incidents" className="hover:text-primary-400 transition-colors">
                    Liste des incidents
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold text-lg mb-4">Technologies</h3>
              <p className="text-gray-400 text-sm mb-2">
                Next.js • React • TypeScript • Node.js • Express • PostgreSQL • Prisma • Socket.IO
              </p>
              <p className="text-gray-400 text-sm">
                Web Audio API • Leaflet • React Query • Service Worker • IndexedDB • Zod • Winston
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center space-y-4">
            <p className="text-gray-400 text-sm">
              Développé par <span className="text-white font-semibold">Teddy Establet</span>
            </p>
            <a
              href="https://www.amcnumerique.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              AMC Numérique
            </a>
          </div>
        </div>
      </footer>
      </div>
    </>
  );
}
