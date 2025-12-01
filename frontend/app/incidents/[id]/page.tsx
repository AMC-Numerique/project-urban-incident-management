'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import api from '@/lib/api'
import { Incident, IncidentStatus, UserRole } from '@/lib/types'
import Navbar from '@/components/Navbar'
import ValidationButtons from '@/components/ValidationButtons'
import DuplicateAlert from '@/components/DuplicateAlert'
import StructuredData from '@/components/StructuredData'
import { generateIncidentStructuredData } from '@/lib/seo'

// Note: Les metadata dynamiques sont gérées côté serveur via generateMetadata
// dans un fichier séparé pour Next.js App Router

const statusColors: Record<IncidentStatus, string> = {
  NOUVEAU: 'bg-danger-100 text-danger-800 border-danger-300',
  EN_TRAITEMENT: 'bg-warning-100 text-warning-800 border-warning-300',
  RESOLU: 'bg-success-100 text-success-800 border-success-300',
  FERME: 'bg-gray-100 text-gray-800 border-gray-300',
}

export default function IncidentDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      setUser(JSON.parse(userStr))
    }
  }, [])

  // Récupérer l'incident
  const { data: incident, isLoading } = useQuery<Incident>({
    queryKey: ['incident', id],
    queryFn: async () => {
      const response = await api.get(`/incidents/${id}`)
      return response.data.data
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!incident) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-danger-50 border-l-4 border-danger-500 text-danger-700 p-4 rounded-lg">
            <p className="font-medium">Incident introuvable</p>
          </div>
        </div>
      </div>
    )
  }

  // Structured data JSON-LD pour l'incident
  const incidentStructuredData = JSON.parse(
    generateIncidentStructuredData({
      id: incident.id,
      title: incident.title,
      description: incident.description,
      type: incident.type,
      latitude: incident.latitude,
      longitude: incident.longitude,
      address: incident.address,
      createdAt: incident.createdAt,
      status: incident.status,
    })
  );

  return (
    <>
      <StructuredData data={incidentStructuredData} />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Link
            href="/incidents"
            className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour à la liste
          </Link>
        </nav>

        {/* Carte principale */}
        <div className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 border border-gray-100 mb-6 animate-fadeIn">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{incident.title}</h1>
              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[incident.status]}`}>
                  {incident.status.replace(/_/g, ' ')}
                </span>
                <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-semibold">
                  {incident.type.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
            <Link
              href={`/map?lat=${incident.latitude}&lng=${incident.longitude}`}
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Voir sur la carte
            </Link>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
            <p className="text-gray-700 leading-relaxed">{incident.description}</p>
          </div>

          {/* Informations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            {incident.address && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-1">Adresse</h3>
                <p className="text-gray-900">{incident.address}</p>
              </div>
            )}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Coordonnées</h3>
              <p className="text-gray-900">
                {incident.latitude.toFixed(6)}, {incident.longitude.toFixed(6)}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Créé le</h3>
              <p className="text-gray-900">
                {new Date(incident.createdAt).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            {incident.resolvedAt && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-1">Résolu le</h3>
                <p className="text-gray-900">
                  {new Date(incident.resolvedAt).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            )}
          </div>

          {/* Assignation */}
          {incident.assignedTo && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">Assigné à</h3>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {incident.assignedTo.firstName[0]}{incident.assignedTo.lastName[0]}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {incident.assignedTo.firstName} {incident.assignedTo.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{incident.assignedTo.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Créateur */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-sm font-semibold text-gray-500 mb-2">Déclaré par</h3>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">
                  {incident.createdBy.firstName[0]}{incident.createdBy.lastName[0]}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {incident.createdBy.firstName} {incident.createdBy.lastName}
                </p>
                <p className="text-sm text-gray-500">{incident.createdBy.email}</p>
              </div>
            </div>
          </div>

          {/* Priorité */}
          {incident.priority !== undefined && (
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">Priorité communautaire</h3>
              <div className="flex items-center space-x-2">
                <span className={`text-lg font-bold ${
                  incident.priority >= 5 ? 'text-green-600' :
                  incident.priority <= -3 ? 'text-red-600' :
                  'text-gray-600'
                }`}>
                  {incident.priority > 0 ? '+' : ''}{incident.priority}
                </span>
                <span className="text-sm text-gray-500">
                  {incident.priority >= 5 ? '(Priorité élevée)' :
                   incident.priority <= -3 ? '(Nécessite revalidation)' :
                   '(Priorité normale)'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Validation communautaire */}
        <div className="mb-6">
          <ValidationButtons
            incidentId={incident.id}
            onValidationChange={() => {
              // Invalider les queries pour rafraîchir les données
              window.location.reload();
            }}
          />
        </div>

        {/* Alertes de doublons */}
        <div className="mb-6">
          <DuplicateAlert incidentId={incident.id} />
        </div>

        {/* Commentaires */}
        {incident.comments && incident.comments.length > 0 && (
          <div className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 border border-gray-100 mb-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Commentaires ({incident.comments.length})</h2>
            <div className="space-y-4">
              {incident.comments.map((comment) => (
                <div key={comment.id} className="border-l-4 border-primary-200 pl-4 py-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-semibold">
                          {comment.author.firstName[0]}{comment.author.lastName[0]}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {comment.author.firstName} {comment.author.lastName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    {comment.isInternal && (
                      <span className="px-2 py-1 bg-warning-100 text-warning-800 rounded text-xs font-semibold">
                        Interne
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </>
  )
}

