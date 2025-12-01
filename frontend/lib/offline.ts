/**
 * Gestion du mode offline avec IndexedDB
 */

const DB_NAME = 'urban-incidents-db'
const DB_VERSION = 1
const STORE_NAME = 'incidents'

interface OfflineIncident {
  id?: string
  title: string
  description: string
  type: string
  latitude: number
  longitude: number
  address?: string
  images?: string[]
  _offline: boolean
  _synced: boolean
  createdAt?: string
}

let db: IDBDatabase | null = null

/**
 * Ouvrir la base de données IndexedDB
 */
export async function openDB(): Promise<IDBDatabase> {
  if (db) return db

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true })
        store.createIndex('synced', '_synced', { unique: false })
        store.createIndex('offline', '_offline', { unique: false })
      }
    }
  })
}

/**
 * Sauvegarder un incident en local
 */
export async function saveIncidentOffline(incident: OfflineIncident): Promise<string> {
  const database = await openDB()
  const transaction = database.transaction([STORE_NAME], 'readwrite')
  const store = transaction.objectStore(STORE_NAME)

  const data = {
    ...incident,
    _offline: true,
    _synced: false,
    createdAt: new Date().toISOString(),
  }

  return new Promise((resolve, reject) => {
    const request = store.add(data)
    request.onsuccess = () => {
      resolve(request.result as string)
    }
    request.onerror = () => reject(request.error)
  })
}

/**
 * Récupérer tous les incidents non synchronisés
 */
export async function getUnsyncedIncidents(): Promise<OfflineIncident[]> {
  const database = await openDB()
  const transaction = database.transaction([STORE_NAME], 'readonly')
  const store = transaction.objectStore(STORE_NAME)
  const index = store.index('synced')

  return new Promise((resolve, reject) => {
    const request = index.getAll(false)
    request.onsuccess = () => {
      resolve(request.result as OfflineIncident[])
    }
    request.onerror = () => reject(request.error)
  })
}

/**
 * Marquer un incident comme synchronisé
 */
export async function markIncidentAsSynced(id: string): Promise<void> {
  const database = await openDB()
  const transaction = database.transaction([STORE_NAME], 'readwrite')
  const store = transaction.objectStore(STORE_NAME)

  return new Promise((resolve, reject) => {
    const getRequest = store.get(id)
    getRequest.onsuccess = () => {
      const incident = getRequest.result
      if (incident) {
        incident._synced = true
        incident._offline = false
        const updateRequest = store.put(incident)
        updateRequest.onsuccess = () => resolve()
        updateRequest.onerror = () => reject(updateRequest.error)
      } else {
        resolve()
      }
    }
    getRequest.onerror = () => reject(getRequest.error)
  })
}

/**
 * Vérifier si on est en ligne
 */
export function isOnline(): boolean {
  return navigator.onLine
}

/**
 * Écouter les changements de statut réseau
 */
export function onOnlineStatusChange(callback: (online: boolean) => void): () => void {
  const handleOnline = () => callback(true)
  const handleOffline = () => callback(false)

  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)

  return () => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  }
}

