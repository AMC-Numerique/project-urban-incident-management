'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { Statistics, UserRole, IncidentStatus, IncidentType } from '@/lib/types'
import Navbar from '@/components/Navbar'
import { io, Socket } from 'socket.io-client'
import Link from 'next/link'
import StructuredData from '@/components/StructuredData'
import { generateOrganizationStructuredData } from '@/lib/seo'

const statusColors: Record<IncidentStatus, string> = {
  NOUVEAU: 'bg-danger-100 text-danger-800 border-danger-200',
  EN_TRAITEMENT: 'bg-warning-100 text-warning-800 border-warning-200',
  RESOLU: 'bg-success-100 text-success-800 border-success-200',
  FERME: 'bg-gray-100 text-gray-800 border-gray-200',
}

const typeIcons: Record<IncidentType, string> = {
  NID_DE_POULE: '🕳️',
  LAMPADAIRE_CASSE: '💡',
  TAG: '🎨',
  DEPOT_SAUVAGE: '🗑️',
  AUTRE: '📍',
}

export default function DashboardPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [socket, setSocket] = useState<Socket | null>(null)

  // Vérifier l'authentification
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userStr = localStorage.getItem('user')
    if (!token || !userStr) {
      router.push('/login')
      return
    }

    const user = JSON.parse(userStr)
    if (user.role === UserRole.CITIZEN) {
      router.push('/map')
      return
    }

    // Initialiser Socket.IO
    const socketInstance = io(process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3001')
    setSocket(socketInstance)

    // Écouter les mises à jour d'incidents
    socketInstance.on('incident:status-changed', () => {
      queryClient.invalidateQueries({ queryKey: ['statistics'] })
    })

    return () => {
      socketInstance.disconnect()
    }
  }, [router, queryClient])

  // Récupérer les statistiques
  const { data: statistics, isLoading } = useQuery<Statistics>({
    queryKey: ['statistics'],
    queryFn: async () => {
      const response = await api.get('/statistics/global')
      return response.data.data
    },
    refetchInterval: 30000,
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des statistiques...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!statistics) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-danger-50 border-l-4 border-danger-500 text-danger-700 p-4 rounded-lg">
            <p className="font-medium">Erreur lors du chargement des statistiques</p>
          </div>
        </div>
      </div>
    )
  }

  // Calculer les pourcentages pour les graphiques
  const totalStatus = Object.values(statistics.incidentsByStatus).reduce((a, b) => a + b, 0)
  const statusPercentages = Object.entries(statistics.incidentsByStatus).map(([status, count]) => ({
    status,
    count,
    percentage: totalStatus > 0 ? (count / totalStatus) * 100 : 0,
  }))

  // Structured data pour la page dashboard
  const structuredData = JSON.parse(generateOrganizationStructuredData());

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600">Vue d'ensemble des incidents urbains</p>
        </div>

        {/* Statistiques globales - Cartes principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100 hover:shadow-glow transition-all duration-300 animate-fadeIn group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Incidents</p>
                <p className="text-3xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors duration-300">{statistics.totalIncidents}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center group-hover:from-primary-200 group-hover:to-primary-300 transition-all duration-300">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100 hover:shadow-glow transition-all duration-300 animate-fadeIn group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Dernières 24h</p>
                <p className="text-3xl font-bold text-gray-900 group-hover:text-success-600 transition-colors duration-300">{statistics.recentActivity.last24h}</p>
                <p className="text-xs text-gray-500 mt-1">Nouveaux incidents</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-success-100 to-success-200 rounded-lg flex items-center justify-center group-hover:from-success-200 group-hover:to-success-300 transition-all duration-300">
                <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-200 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">7 derniers jours</p>
                <p className="text-3xl font-bold text-gray-900">{statistics.recentActivity.last7d}</p>
                <p className="text-xs text-gray-500 mt-1">Cette semaine</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-200 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Temps moyen</p>
                <p className="text-3xl font-bold text-gray-900">
                  {statistics.averageResolutionTime
                    ? `${Math.round(statistics.averageResolutionTime)}h`
                    : 'N/A'}
                </p>
                <p className="text-xs text-gray-500 mt-1">Résolution</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
          {/* Répartition par statut avec graphique */}
          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Répartition par Statut</h2>
              <Link href="/map" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                Voir tout →
              </Link>
            </div>
            <div className="space-y-4">
              {statusPercentages.map(({ status, count, percentage }) => (
                <div key={status} className="animate-fadeIn">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[status as IncidentStatus]}`}>
                        {status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        status === 'NOUVEAU' ? 'bg-danger-500' :
                        status === 'EN_TRAITEMENT' ? 'bg-warning-500' :
                        status === 'RESOLU' ? 'bg-success-500' :
                        'bg-gray-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Répartition par type */}
          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Répartition par Type</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Object.entries(statistics.incidentsByType).map(([type, count]) => (
                <div
                  key={type}
                  className="bg-gradient-to-br from-gray-50 to-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow duration-200 animate-fadeIn"
                >
                  <div className="text-3xl mb-2">{typeIcons[type as IncidentType]}</div>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-600 mt-1">{type.replace(/_/g, ' ')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top zones et activité récente */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Top zones */}
          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Top Zones</h2>
            <div className="space-y-3">
              {statistics.topZones.slice(0, 10).map((zone, index) => (
                <div
                  key={zone.zone}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 animate-fadeIn"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      index === 0 ? 'bg-warning-500 text-white' :
                      index === 1 ? 'bg-gray-400 text-white' :
                      index === 2 ? 'bg-warning-600 text-white' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Zone {zone.zone}</p>
                      <p className="text-xs text-gray-500">Coordonnées géographiques</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary-600">{zone.count}</p>
                    <p className="text-xs text-gray-500">incidents</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activité récente */}
          <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Activité Récente</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg border border-primary-200 hover:shadow-glow transition-all duration-300">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Dernières 24h</p>
                    <p className="text-xs text-gray-600">{statistics.recentActivity.last24h} nouveaux incidents</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-600">{statistics.recentActivity.last24h}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-400 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">7 derniers jours</p>
                    <p className="text-xs text-gray-600">{statistics.recentActivity.last7d} incidents</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-700">{statistics.recentActivity.last7d}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-400 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">30 derniers jours</p>
                    <p className="text-xs text-gray-600">{statistics.recentActivity.last30d} incidents</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-700">{statistics.recentActivity.last30d}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  )
}
