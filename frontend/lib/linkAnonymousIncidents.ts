/**
 * Fonction pour lier les incidents anonymes à un compte utilisateur
 * 
 * Cette fonction permet de transférer tous les incidents créés avec un token anonyme
 * vers le compte utilisateur authentifié. Utile lorsqu'un utilisateur anonyme
 * décide de créer un compte après avoir créé des incidents.
 */

import api from './api';
import { getAnonymousToken, clearAnonymousToken } from './anonymousToken';

export interface LinkAnonymousIncidentsResult {
  message: string;
  linkedCount: number;
}

/**
 * Lie les incidents anonymes au compte utilisateur actuellement connecté
 * 
 * @returns Résultat de la liaison avec le nombre d'incidents liés
 */
export async function linkAnonymousIncidents(): Promise<LinkAnonymousIncidentsResult> {
  const anonymousToken = getAnonymousToken();

  if (!anonymousToken) {
    return {
      message: 'Aucun token anonyme trouvé',
      linkedCount: 0,
    };
  }

  try {
    const response = await api.post<{ success: boolean; data: LinkAnonymousIncidentsResult }>(
      '/incidents/link-anonymous',
      { anonymousToken }
    );

    // Supprimer le token anonyme après liaison réussie
    if (response.data.data.linkedCount > 0) {
      clearAnonymousToken();
    }

    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.error?.message || 'Erreur lors de la liaison des incidents'
    );
  }
}

