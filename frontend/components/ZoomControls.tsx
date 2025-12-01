'use client'

import { useMap } from 'react-leaflet'

/**
 * Composant de contrôles de zoom personnalisés
 * 
 * Fournit des boutons pour zoomer et dézoomer la carte
 * avec un design moderne et élégant
 */
export default function ZoomControls() {
  const map = useMap()

  const handleZoomIn = () => {
    map.zoomIn()
  }

  const handleZoomOut = () => {
    map.zoomOut()
  }

  return (
    <div className="absolute top-1/2 right-4 transform -translate-y-1/2 z-[1000] flex flex-col space-y-2">
      {/* Bouton zoom in */}
      <button
        onClick={handleZoomIn}
        className="bg-white rounded-lg shadow-lg p-3 hover:shadow-xl transition-all duration-200 flex items-center justify-center group hover:bg-primary-50 border border-gray-200 hover:border-primary-300"
        aria-label="Zoomer"
        title="Zoomer"
      >
        <svg 
          className="w-5 h-5 text-gray-700 group-hover:text-primary-600 transition-colors duration-200" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2.5} 
            d="M12 4v16m8-8H4" 
          />
        </svg>
      </button>

      {/* Séparateur visuel */}
      <div className="h-px bg-gray-200 mx-2"></div>

      {/* Bouton zoom out */}
      <button
        onClick={handleZoomOut}
        className="bg-white rounded-lg shadow-lg p-3 hover:shadow-xl transition-all duration-200 flex items-center justify-center group hover:bg-primary-50 border border-gray-200 hover:border-primary-300"
        aria-label="Dézoomer"
        title="Dézoomer"
      >
        <svg 
          className="w-5 h-5 text-gray-700 group-hover:text-primary-600 transition-colors duration-200" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2.5} 
            d="M20 12H4" 
          />
        </svg>
      </button>
    </div>
  )
}

