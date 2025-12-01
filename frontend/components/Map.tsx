'use client'

import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Incident, IncidentStatus } from '@/lib/types'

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

// Composant pour centrer la carte
function MapCenter({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [map, center])
  return null
}

export default function Map({ incidents, onIncidentClick }: MapProps) {
  const mapRef = useRef<L.Map | null>(null)

  // Centrer la carte sur Paris par défaut
  const defaultCenter: [number, number] = [48.8566, 2.3522]
  const defaultZoom = 13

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

  return (
    <MapContainer
      center={defaultCenter}
      zoom={defaultZoom}
      style={{ height: '100%', width: '100%', zIndex: 0 }}
      ref={mapRef}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapCenter center={defaultCenter} />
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
