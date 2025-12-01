'use client'

import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Incident } from '@/lib/types'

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
}

export default function Map({ incidents, onIncidentClick }: MapProps) {
  const mapRef = useRef<L.Map | null>(null)

  // Centrer la carte sur Paris par défaut
  const defaultCenter: [number, number] = [48.8566, 2.3522]
  const defaultZoom = 13

  // Couleur des marqueurs selon le statut
  const getMarkerColor = (status: string) => {
    switch (status) {
      case 'NOUVEAU':
        return 'red'
      case 'EN_TRAITEMENT':
        return 'orange'
      case 'RESOLU':
        return 'green'
      default:
        return 'gray'
    }
  }

  // Créer une icône personnalisée
  const createIcon = (status: string) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${getMarkerColor(status)}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    })
  }

  return (
    <MapContainer
      center={defaultCenter}
      zoom={defaultZoom}
      style={{ height: '100%', width: '100%' }}
      ref={mapRef}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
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
          <Popup>
            <div>
              <h3 className="font-bold">{incident.title}</h3>
              <p className="text-sm text-gray-600">{incident.type.replace(/_/g, ' ')}</p>
              <p className="text-sm text-gray-500">{incident.status}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

