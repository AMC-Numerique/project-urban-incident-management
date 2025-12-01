import { io, Socket } from 'socket.io-client';

/**
 * Instance singleton du client WebSocket
 * 
 * Utilisée pour recevoir les mises à jour en temps réel des incidents,
 * notamment les validations communautaires et les changements de priorité.
 */
let socket: Socket | null = null;

/**
 * Obtenir l'instance du client WebSocket
 * 
 * @param apiUrl - URL de l'API backend (par défaut: process.env.NEXT_PUBLIC_API_URL)
 * @returns Instance du client Socket.IO
 */
export function getSocket(apiUrl?: string): Socket {
  if (socket && socket.connected) {
    return socket;
  }

  const url = apiUrl || process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3001';

  socket = io(url, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('WebSocket connecté');
  });

  socket.on('disconnect', () => {
    console.log('WebSocket déconnecté');
  });

  socket.on('error', (error) => {
    console.error('Erreur WebSocket:', error);
  });

  return socket;
}

/**
 * Déconnecter le client WebSocket
 */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Rejoindre une room pour un incident spécifique
 * Permet de recevoir les mises à jour en temps réel pour cet incident
 */
export function joinIncidentRoom(incidentId: string) {
  const ws = getSocket();
  ws.emit('incident:join', incidentId);
}

/**
 * Quitter une room pour un incident spécifique
 */
export function leaveIncidentRoom(incidentId: string) {
  const ws = getSocket();
  ws.emit('incident:leave', incidentId);
}

