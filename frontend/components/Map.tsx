'use client'

import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Incident, IncidentStatus } from '@/lib/types'
import ZoomControls from './ZoomControls'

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

  // Position par défaut (Paris) si géolocalisation échoue
  const defaultCenter: [number, number] = [48.8566, 2.3522]
  
  // Obtenir la position de l'utilisateur
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude])
          setLocationLoading(false)
        },
        () => {
          // Si la géolocalisation échoue, utiliser le centre initial ou Paris
          setUserLocation(initialCenter || defaultCenter)
          setLocationLoading(false)
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      )
    } else {
      setUserLocation(initialCenter || defaultCenter)
      setLocationLoading(false)
    }
  }, [initialCenter])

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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Localisation en cours...</p>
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
      
      {/* Marqueur de position utilisateur */}
      {userLocation && (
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
