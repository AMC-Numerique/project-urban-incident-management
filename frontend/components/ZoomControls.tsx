'use client'

import { useMap } from 'react-leaflet'
import { playSound } from '@/lib/sounds'

/**
 * Composant de contrôles de zoom personnalisés
 * 
 * Fournit des boutons pour zoomer et dézoomer la carte
 * avec un design moderne et élégant
 */
export default function ZoomControls() {
  const map = useMap()

  const handleZoomIn = () => {
    playSound.click()
    map.zoomIn()
  }

  const handleZoomOut = () => {
    playSound.click()
    map.zoomOut()
  }

  return (
    <div className="absolute top-1/2 right-4 transform -translate-y-1/2 z-[1000] flex flex-col">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Bouton zoom in */}
        <button
          onClick={handleZoomIn}
          className="w-12 h-12 flex items-center justify-center group hover:bg-gradient-to-br hover:from-primary-50 hover:to-primary-100 transition-all duration-200 border-b border-gray-100 hover:border-primary-200"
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

        {/* Bouton zoom out */}
        <button
          onClick={handleZoomOut}
          className="w-12 h-12 flex items-center justify-center group hover:bg-gradient-to-br hover:from-primary-50 hover:to-primary-100 transition-all duration-200"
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
    </div>
  )
}

