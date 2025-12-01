'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import api from '@/lib/api'
import { Incident, IncidentStatus, IncidentType, UserRole } from '@/lib/types'
import Navbar from '@/components/Navbar'
import StructuredData from '@/components/StructuredData'
import { generateWebSiteStructuredData } from '@/lib/seo'

const statusColors: Record<IncidentStatus, string> = {
  NOUVEAU: 'bg-danger-100 text-danger-800 border-danger-300',
  EN_TRAITEMENT: 'bg-warning-100 text-warning-800 border-warning-300',
  RESOLU: 'bg-success-100 text-success-800 border-success-300',
  FERME: 'bg-gray-100 text-gray-800 border-gray-300',
}

const typeIcons: Record<IncidentType, string> = {
  NID_DE_POULE: '🕳️',
  LAMPADAIRE_CASSE: '💡',
  TAG: '🎨',
  DEPOT_SAUVAGE: '🗑️',
  AUTRE: '📍',
}

export default function IncidentsPage() {
  const router = useRouter()
  const [filters, setFilters] = useState({
    status: '' as IncidentStatus | '',
    type: '' as IncidentType | '',
    search: '',
  })
  const [page, setPage] = useState(1)
  const limit = 20

  // L'authentification n'est plus obligatoire
  // Les utilisateurs peuvent consulter leurs incidents via token anonyme

  // Récupérer les incidents
  const { data: incidentsData, isLoading } = useQuery({
    queryKey: ['incidents', filters, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(filters.status && { status: filters.status }),
        ...(filters.type && { type: filters.type }),
        ...(filters.search && { search: filters.search }),
      })
      const response = await api.get(`/incidents?${params}`)
      return response.data.data
    },
  })

  const incidents = incidentsData?.incidents || []
  const pagination = incidentsData?.pagination

  // Structured data pour la page liste incidents
  const structuredData = JSON.parse(generateWebSiteStructuredData());

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                Liste des Incidents
              </h1>
              <p className="text-gray-600">
                {pagination ? `${pagination.total} incident(s) au total` : 'Chargement...'}
              </p>
            </div>
            <Link
              href="/incidents/new"
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:shadow-glow hover:from-primary-700 hover:to-primary-800 transition-all duration-300 transform hover:scale-105"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nouvel Incident
            </Link>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-xl shadow-soft p-4 sm:p-6 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Recherche */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Recherche</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={filters.search}
                  onChange={(e) => {
                    setFilters({ ...filters, search: e.target.value })
                    setPage(1)
                  }}
                />
              </div>
            </div>

            {/* Filtre statut */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={filters.status}
                onChange={(e) => {
                  setFilters({ ...filters, status: e.target.value as IncidentStatus | '' })
                  setPage(1)
                }}
              >
                <option value="">Tous les statuts</option>
                {Object.values(IncidentStatus).map((status) => (
                  <option key={status} value={status}>
                    {status.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtre type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={filters.type}
                onChange={(e) => {
                  setFilters({ ...filters, type: e.target.value as IncidentType | '' })
                  setPage(1)
                }}
              >
                <option value="">Tous les types</option>
                {Object.values(IncidentType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Liste des incidents */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement des incidents...</p>
            </div>
          </div>
        ) : incidents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-soft p-12 text-center border border-gray-100">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun incident trouvé</h3>
            <p className="text-gray-600 mb-6">Essayez de modifier vos filtres de recherche</p>
            <Link
              href="/incidents/new"
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:shadow-glow hover:from-primary-700 hover:to-primary-800 transition-all duration-300 transform hover:scale-105"
            >
              Créer le premier incident
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
              {incidents.map((incident) => (
                <Link
                  key={incident.id}
                  href={`/incidents/${incident.id}`}
                  className="bg-white rounded-xl shadow-soft p-6 border border-gray-100 hover:shadow-glow transition-all duration-300 transform hover:scale-[1.02] animate-fadeIn group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{typeIcons[incident.type]}</span>
                      <h3 className="font-bold text-gray-900 line-clamp-1">{incident.title}</h3>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{incident.description}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${statusColors[incident.status]}`}>
                      {incident.status.replace(/_/g, ' ')}
                    </span>
                    <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-semibold">
                      {incident.type.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-100">
                    <span>{new Date(incident.createdAt).toLocaleDateString('fr-FR')}</span>
                    {incident._count && (
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        {incident._count.comments}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Précédent
                </button>
                <span className="px-4 py-2 text-sm text-gray-700">
                  Page {pagination.page} sur {pagination.totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Suivant
                </button>
              </div>
            )}
          </>
        )}
      </div>
      </div>
    </>
  )
}

