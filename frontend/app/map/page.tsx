'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import api from '@/lib/api'
import { Incident, IncidentStatus } from '@/lib/types'
import Navbar from '@/components/Navbar'
import StructuredData from '@/components/StructuredData'
import { generateWebSiteStructuredData } from '@/lib/seo'
import { playSound } from '@/lib/sounds'

// Import dynamique de la carte pour éviter les erreurs SSR
const MapComponent = dynamic(() => import('@/components/Map'), { ssr: false })

const statusColors: Record<IncidentStatus, string> = {
  NOUVEAU: 'bg-danger-100 text-danger-800 border-danger-300',
  EN_TRAITEMENT: 'bg-warning-100 text-warning-800 border-warning-300',
  RESOLU: 'bg-success-100 text-success-800 border-success-300',
  FERME: 'bg-gray-100 text-gray-800 border-gray-300',
}

export default function MapPage() {
  const router = useRouter()
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [showList, setShowList] = useState(false)

  // L'authentification n'est plus obligatoire
  // Les utilisateurs peuvent consulter la carte sans compte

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
      <div className="h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement de la carte...</p>
          </div>
        </div>
      </div>
    )
  }

  const incidents = incidentsData || []

  // Structured data pour la page carte
  const structuredData = JSON.parse(generateWebSiteStructuredData());

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="h-screen flex flex-col bg-gray-50">
        <Navbar />
      <div className="flex-1 relative overflow-hidden">
        {/* Carte */}
        <div className="absolute inset-0">
          <MapComponent
            incidents={incidents}
            onIncidentClick={setSelectedIncident}
          />
        </div>

        {/* Contrôles */}
        <div className="absolute top-4 left-4 z-10 flex flex-col space-y-2">
          {/* Bouton liste */}
          <button
            onClick={() => {
              playSound.click()
              if (!showList) {
                playSound.open()
              } else {
                playSound.close()
              }
              setShowList(!showList)
            }}
            className="bg-white rounded-lg shadow-lg p-3 hover:shadow-xl transition-shadow duration-200"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Bouton nouveau */}
          <Link
            href="/incidents/new"
            className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg shadow-lg p-3 hover:shadow-glow hover:from-primary-700 hover:to-primary-800 transition-all duration-300 flex items-center justify-center transform hover:scale-105"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </Link>
        </div>

        {/* Liste des incidents (mobile) */}
        {showList && (
          <div className="absolute inset-y-0 left-0 w-full sm:w-96 bg-white shadow-2xl z-20 animate-slideIn overflow-y-auto">
            <div className="p-4 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Incidents ({incidents.length})</h2>
                <button
                  onClick={() => {
                    playSound.close()
                    setShowList(false)
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-4 space-y-3">
              {incidents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Aucun incident pour le moment</p>
                </div>
              ) : (
                incidents.map((incident) => (
                  <div
                    key={incident.id}
                    onClick={() => {
                      playSound.click()
                      setSelectedIncident(incident)
                      setShowList(false)
                    }}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200 cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 flex-1">{incident.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${statusColors[incident.status]}`}>
                        {incident.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{incident.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{incident.type.replace(/_/g, ' ')}</span>
                      <span>{new Date(incident.createdAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Détails de l'incident sélectionné */}
        {selectedIncident && !showList && (
          <div className="absolute top-4 right-4 w-full sm:w-96 bg-white rounded-xl shadow-2xl z-10 animate-fadeIn max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 flex-1">{selectedIncident.title}</h3>
                <button
                  onClick={() => {
                    playSound.close()
                    setSelectedIncident(null)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">{selectedIncident.description}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[selectedIncident.status]}`}>
                    {selectedIncident.status.replace(/_/g, ' ')}
                  </span>
                  <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-semibold">
                    {selectedIncident.type.replace(/_/g, ' ')}
                  </span>
                </div>

                {selectedIncident.address && (
                  <div className="flex items-start space-x-2 text-sm text-gray-600">
                    <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{selectedIncident.address}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 mb-1">Créé le</p>
                    <p className="font-medium text-gray-900">
                      {new Date(selectedIncident.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  {selectedIncident.resolvedAt && (
                    <div>
                      <p className="text-gray-500 mb-1">Résolu le</p>
                      <p className="font-medium text-gray-900">
                        {new Date(selectedIncident.resolvedAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  )}
                </div>

                {selectedIncident.assignedTo && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">Assigné à</p>
                    <p className="font-medium text-gray-900">
                      {selectedIncident.assignedTo.firstName} {selectedIncident.assignedTo.lastName}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Légende */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 z-10 hidden sm:block">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Légende</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-danger-500"></div>
              <span>Nouveau</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-warning-500"></div>
              <span>En traitement</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-success-500"></div>
              <span>Résolu</span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  )
}
