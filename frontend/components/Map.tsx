'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Incident, IncidentStatus } from '@/lib/types'
import ZoomControls from './ZoomControls'
import { playSound } from '@/lib/sounds'

// Fix pour les icônes Leaflet avec Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

interface MapProps {
  incidents: Incident[]
  onIncidentClick?: (incident: Incident) => void
  initialCenter?: [number, number]
  initialZoom?: number
}

// Composant pour centrer la carte
function MapCenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom)
  }, [map, center, zoom])
  return null
}

export default function Map({ incidents, onIncidentClick, initialCenter, initialZoom = 13 }: MapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [locationLoading, setLocationLoading] = useState(true)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [showPermissionHelp, setShowPermissionHelp] = useState(false)

  // Position par défaut (Paris) si géolocalisation échoue
  const defaultCenter: [number, number] = [48.8566, 2.3522]
  
  // Obtenir la position de l'utilisateur au chargement
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocationError('La géolocalisation n\'est pas supportée par votre navigateur')
      setUserLocation(initialCenter || defaultCenter)
      setLocationLoading(false)
      return
    }

    setLocationLoading(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setUserLocation([lat, lng])
        setLocationLoading(false)
        setLocationError(null)
      },
      (error) => {
        console.error('Erreur de géolocalisation:', error)
        
        let errorMessage = 'Impossible de récupérer votre position'
        let showHelp = false
        
        // Gérer les différents codes d'erreur
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permission de géolocalisation refusée. Veuillez autoriser l\'accès à votre position.'
            showHelp = true
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Position indisponible. La carte affiche Paris par défaut.'
            break
          case error.TIMEOUT:
            errorMessage = 'Délai d\'attente dépassé. La carte affiche Paris par défaut.'
            break
          default:
            errorMessage = 'Erreur de géolocalisation. La carte affiche Paris par défaut.'
        }
        
        setLocationError(errorMessage)
        setShowPermissionHelp(showHelp)
        // Utiliser le centre initial si fourni, sinon Paris
        setUserLocation(initialCenter || defaultCenter)
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    )
  }, [initialCenter])

  // Fonction pour réessayer la géolocalisation
  const getCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationError('La géolocalisation n\'est pas supportée par votre navigateur')
      return
    }

    setLocationLoading(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setUserLocation([lat, lng])
        setLocationLoading(false)
        setLocationError(null)
      },
      (error) => {
        console.error('Erreur de géolocalisation:', error)
        
        let errorMessage = 'Impossible de récupérer votre position'
        let showHelp = false
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permission de géolocalisation refusée. Veuillez autoriser l\'accès à votre position.'
            showHelp = true
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Position indisponible. La carte affiche Paris par défaut.'
            break
          case error.TIMEOUT:
            errorMessage = 'Délai d\'attente dépassé. La carte affiche Paris par défaut.'
            break
          default:
            errorMessage = 'Erreur de géolocalisation. La carte affiche Paris par défaut.'
        }
        
        setLocationError(errorMessage)
        setShowPermissionHelp(showHelp)
        setUserLocation(initialCenter || defaultCenter)
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    )
  }

  // Centre de la carte : position utilisateur ou centre initial ou Paris
  const mapCenter = userLocation || initialCenter || defaultCenter

  // Couleur des marqueurs selon le statut
  const getMarkerColor = (status: IncidentStatus) => {
    switch (status) {
      case IncidentStatus.NOUVEAU:
        return '#ef4444' // danger-500
      case IncidentStatus.EN_TRAITEMENT:
        return '#f59e0b' // warning-500
      case IncidentStatus.RESOLU:
        return '#22c55e' // success-500
      default:
        return '#6b7280' // gray-500
    }
  }

  // Créer une icône personnalisée avec SVG
  const createIcon = (status: IncidentStatus) => {
    const color = getMarkerColor(status)
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background-color: ${color};
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            width: 8px;
            height: 8px;
            background-color: white;
            border-radius: 50%;
          "></div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    })
  }

  // Afficher un loader pendant le chargement de la position
  if (locationLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gray-100">
        <div className="text-center max-w-md px-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Localisation en cours...</p>
          <p className="mt-2 text-sm text-gray-500">Veuillez autoriser l'accès à votre position</p>
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-left">
            <p className="text-xs font-semibold text-blue-900 mb-2">Si aucune demande n'apparaît :</p>
            <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
              <li>Cliquez sur l'icône <strong>🔒</strong> ou <strong>ℹ️</strong> dans la barre d'adresse</li>
              <li>Cherchez "Géolocalisation" ou "Localisation"</li>
              <li>Sélectionnez <strong>"Autoriser"</strong> ou <strong>"Demander"</strong></li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  return (
    <MapContainer
      center={mapCenter}
      zoom={initialZoom}
      style={{ height: '100%', width: '100%', zIndex: 0 }}
      ref={mapRef}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapCenter center={mapCenter} zoom={initialZoom} />
      <ZoomControls />
      
      {/* Bouton pour réessayer la géolocalisation */}
      {locationError && (
        <div className="absolute top-4 right-4 z-[1000] bg-white rounded-lg shadow-lg p-4 max-w-sm animate-fadeIn">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-warning-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 mb-1">Géolocalisation</p>
              <p className="text-xs text-gray-600 mb-3">{locationError}</p>
              
              {/* Instructions pour autoriser la permission */}
              {showPermissionHelp && (
                <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs font-semibold text-blue-900 mb-2">Comment autoriser :</p>
                  <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
                    <li>Cliquez sur l'icône <strong>🔒</strong> ou <strong>ℹ️</strong> dans la barre d'adresse</li>
                    <li>Sélectionnez <strong>"Autoriser"</strong> pour la géolocalisation</li>
                    <li>Ou allez dans <strong>Paramètres → Confidentialité → Géolocalisation</strong></li>
                  </ul>
                </div>
              )}
              
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    playSound.click()
                    setShowPermissionHelp(false)
                    getCurrentLocation()
                  }}
                  className="flex-1 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                >
                  Réessayer
                </button>
                <button
                  onClick={() => {
                    playSound.close()
                    setLocationError(null)
                    setShowPermissionHelp(false)
                  }}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors duration-200"
                  title="Fermer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bouton pour centrer sur la position utilisateur */}
      {userLocation && !locationError && (
        <div className="absolute top-4 right-4 z-[1000]">
          <button
            onClick={() => {
              playSound.click()
              if (mapRef.current) {
                mapRef.current.setView(userLocation, initialZoom)
              }
            }}
            className="bg-white rounded-lg shadow-lg p-3 hover:shadow-xl transition-shadow duration-200 flex items-center justify-center"
            title="Centrer sur ma position"
          >
            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      )}
      
      {/* Marqueur de position utilisateur */}
      {userLocation && !locationError && (
        <Marker
          position={userLocation}
          icon={L.divIcon({
            className: 'user-location-marker',
            html: `
              <div style="
                background-color: #822B76;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 4px solid white;
                box-shadow: 0 2px 8px rgba(130, 43, 118, 0.4);
              "></div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          })}
        >
          <Popup>
            <div className="p-2">
              <p className="font-semibold text-primary-600">Votre position</p>
              <p className="text-xs text-gray-500 mt-1">
                {userLocation[0].toFixed(6)}, {userLocation[1].toFixed(6)}
              </p>
            </div>
          </Popup>
        </Marker>
      )}
      {incidents.map((incident) => (
        <Marker
          key={incident.id}
          position={[incident.latitude, incident.longitude]}
          icon={createIcon(incident.status)}
          eventHandlers={{
            click: () => {
              if (onIncidentClick) {
                onIncidentClick(incident)
              }
            },
          }}
        >
          <Popup className="custom-popup">
            <div className="p-2 min-w-[200px]">
              <h3 className="font-bold text-gray-900 mb-1">{incident.title}</h3>
              <p className="text-sm text-gray-600 mb-2 line-clamp-2">{incident.description}</p>
              <div className="flex items-center space-x-2 text-xs">
                <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded">
                  {incident.type.replace(/_/g, ' ')}
                </span>
                <span className={`px-2 py-1 rounded ${
                  incident.status === IncidentStatus.NOUVEAU ? 'bg-danger-100 text-danger-800' :
                  incident.status === IncidentStatus.EN_TRAITEMENT ? 'bg-warning-100 text-warning-800' :
                  incident.status === IncidentStatus.RESOLU ? 'bg-success-100 text-success-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {incident.status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
