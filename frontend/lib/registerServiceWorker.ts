/**
 * Enregistrer le Service Worker pour le mode offline
 */
export function registerServiceWorker() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker enregistré:', registration.scope);
        })
        .catch((error) => {
          console.error('Erreur enregistrement Service Worker:', error);
        });
    });
  }
}

