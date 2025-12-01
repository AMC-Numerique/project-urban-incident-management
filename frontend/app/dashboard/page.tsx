'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { Statistics, UserRole } from '@/lib/types'
import Navbar from '@/components/Navbar'
import { io, Socket } from 'socket.io-client'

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
      // Rafraîchir les statistiques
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
    refetchInterval: 30000, // Rafraîchir toutes les 30 secondes
  })

  if (isLoading) {
    return (
      <div>
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (!statistics) {
    return (
      <div>
        <Navbar />
        <div className="p-8">Erreur lors du chargement des statistiques</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        {/* Statistiques globales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Total Incidents</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {statistics.totalIncidents}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Dernières 24h</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {statistics.recentActivity.last24h}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Derniers 7 jours</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {statistics.recentActivity.last7d}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Temps moyen résolution</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {statistics.averageResolutionTime
                ? `${Math.round(statistics.averageResolutionTime)}h`
                : 'N/A'}
            </p>
          </div>
        </div>

        {/* Répartition par statut */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Répartition par Statut</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(statistics.incidentsByStatus).map(([status, count]) => (
              <div key={status} className="text-center">
                <p className="text-2xl font-bold text-primary-600">{count}</p>
                <p className="text-sm text-gray-600 mt-1">{status}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Répartition par type */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Répartition par Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(statistics.incidentsByType).map(([type, count]) => (
              <div key={type} className="text-center">
                <p className="text-2xl font-bold text-primary-600">{count}</p>
                <p className="text-sm text-gray-600 mt-1">{type.replace(/_/g, ' ')}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top zones */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Zones</h2>
          <div className="space-y-2">
            {statistics.topZones.slice(0, 10).map((zone, index) => (
              <div key={zone.zone} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                <span className="text-sm font-medium text-gray-700">
                  #{index + 1} Zone {zone.zone}
                </span>
                <span className="text-sm text-gray-600">{zone.count} incidents</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

