/**
 * Enregistrer le Service Worker pour le mode offline
 */
export function registerServiceWorker() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    // Ne pas enregistrer en développement pour éviter les problèmes
    if (process.env.NODE_ENV === 'development') {
      // Désinscrire les service workers existants en dev
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister();
        });
      });
      return;
    }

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

