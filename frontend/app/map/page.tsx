'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import api from '@/lib/api'
import { Incident } from '@/lib/types'
import Navbar from '@/components/Navbar'

// Import dynamique de la carte pour éviter les erreurs SSR
const MapComponent = dynamic(() => import('@/components/Map'), { ssr: false })

export default function MapPage() {
  const router = useRouter()
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)

  // Vérifier l'authentification
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      router.push('/login')
    }
  }, [router])

  // Récupérer tous les incidents
  const { data: incidentsData, isLoading } = useQuery({
    queryKey: ['incidents'],
    queryFn: async () => {
      const response = await api.get('/incidents?limit=1000')
      return response.data.data.incidents as Incident[]
    },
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

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 relative">
        <MapComponent
          incidents={incidentsData || []}
          onIncidentClick={setSelectedIncident}
        />
        {selectedIncident && (
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-6 max-w-sm z-10">
            <button
              onClick={() => setSelectedIncident(null)}
              className="float-right text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
            <h3 className="text-lg font-bold mb-2">{selectedIncident.title}</h3>
            <p className="text-sm text-gray-600 mb-2">{selectedIncident.description}</p>
            <div className="flex items-center space-x-2 text-sm">
              <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded">
                {selectedIncident.type.replace(/_/g, ' ')}
              </span>
              <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded">
                {selectedIncident.status}
              </span>
            </div>
            {selectedIncident.address && (
              <p className="text-sm text-gray-500 mt-2">{selectedIncident.address}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

