'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'
import { IncidentType } from '@/lib/types'
import Navbar from '@/components/Navbar'
import StructuredData from '@/components/StructuredData'
import { generateWebSiteStructuredData } from '@/lib/seo'
import { playSound } from '@/lib/sounds'

const typeOptions = [
  { value: IncidentType.NID_DE_POULE, label: 'Nid de poule', icon: '🕳️', color: 'bg-orange-100 text-orange-800' },
  { value: IncidentType.LAMPADAIRE_CASSE, label: 'Lampadaire cassé', icon: '💡', color: 'bg-yellow-100 text-yellow-800' },
  { value: IncidentType.TAG, label: 'Tag / Graffiti', icon: '🎨', color: 'bg-purple-100 text-purple-800' },
  { value: IncidentType.DEPOT_SAUVAGE, label: 'Dépôt sauvage', icon: '🗑️', color: 'bg-red-100 text-red-800' },
  { value: IncidentType.AUTRE, label: 'Autre', icon: '📍', color: 'bg-gray-100 text-gray-800' },
]

export default function NewIncidentPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: IncidentType.AUTRE,
    latitude: 0,
    longitude: 0,
    address: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [locationLoading, setLocationLoading] = useState(true)

  // L'authentification n'est plus obligatoire
  // Les utilisateurs peuvent créer des incidents sans compte

  // Obtenir la géolocalisation
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }))
          setLocationLoading(false)
        },
        (error) => {
          setLocationError('Impossible d\'obtenir votre position. Vous pouvez la saisir manuellement.')
          setFormData((prev) => ({
            ...prev,
            latitude: 48.8566,
            longitude: 2.3522,
          }))
          setLocationLoading(false)
        }
      )
    } else {
      setLocationError('La géolocalisation n\'est pas supportée par votre navigateur.')
      setFormData((prev) => ({
        ...prev,
        latitude: 48.8566,
        longitude: 2.3522,
      }))
      setLocationLoading(false)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    playSound.submit()
    setError('')
    setLoading(true)

    try {
      await api.post('/incidents', formData)
      playSound.success()
      router.push('/map')
    } catch (err: any) {
      playSound.error()
      setError(err.response?.data?.error?.message || 'Erreur lors de la création de l\'incident')
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLocation = () => {
    setLocationLoading(true)
    setLocationError('')
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }))
          setLocationLoading(false)
        },
        (error) => {
          setLocationError('Impossible d\'obtenir votre position.')
          setLocationLoading(false)
        }
      )
    }
  }

  // Structured data pour la page création incident
  const structuredData = JSON.parse(generateWebSiteStructuredData());

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/map"
            className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 mb-4 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour à la carte
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Déclarer un nouvel incident
          </h1>
          <p className="text-gray-600">Signalez un problème dans votre ville</p>
        </div>

        {/* Alerts */}
        {locationError && (
          <div className="mb-6 bg-warning-50 border-l-4 border-warning-500 text-warning-700 p-4 rounded-lg animate-fadeIn">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{locationError}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-danger-50 border-l-4 border-danger-500 text-danger-700 p-4 rounded-lg animate-fadeIn">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 border border-gray-100 space-y-6 animate-fadeIn">
          {/* Titre */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
              Titre de l'incident *
            </label>
            <input
              type="text"
              id="title"
              required
              minLength={3}
              className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              placeholder="Ex: Grand nid de poule sur la route principale"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            <p className="mt-1 text-xs text-gray-500">Minimum 3 caractères</p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
              Description détaillée *
            </label>
            <textarea
              id="description"
              required
              minLength={10}
              rows={5}
              className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200 resize-none"
              placeholder="Décrivez le problème en détail..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <p className="mt-1 text-xs text-gray-500">Minimum 10 caractères</p>
          </div>

          {/* Type d'incident */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Type d'incident *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {typeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: option.value })}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                    formData.type === option.value
                      ? 'border-primary-500 bg-primary-50 shadow-md transform scale-[1.02]'
                      : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{option.icon}</span>
                    <span className="font-medium text-gray-900">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Adresse */}
          <div>
            <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
              Adresse (optionnel)
            </label>
            <input
              type="text"
              id="address"
              className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              placeholder="Ex: 123 Rue de la République, Paris"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          {/* Géolocalisation */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-semibold text-gray-700">
                Coordonnées géographiques
              </label>
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={locationLoading}
                className="px-3 py-1.5 text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors disabled:opacity-50"
              >
                {locationLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Localisation...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Utiliser ma position
                  </span>
                )}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="latitude" className="block text-xs font-medium text-gray-600 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  id="latitude"
                  step="any"
                  required
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <label htmlFor="longitude" className="block text-xs font-medium text-gray-600 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  id="longitude"
                  step="any"
                  required
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row justify-end space-y-3 space-y-reverse sm:space-y-0 sm:space-x-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full sm:w-auto px-6 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Création en cours...
                </span>
              ) : (
                'Créer l\'incident'
              )}
            </button>
          </div>
        </form>
      </div>
      </div>
    </>
  )
}
