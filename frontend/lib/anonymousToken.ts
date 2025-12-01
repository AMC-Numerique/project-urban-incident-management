/**
 * Gestion des tokens anonymes pour les utilisateurs non authentifiés
 * 
 * Ce module permet de générer et gérer un token anonyme unique (UUID v4)
 * qui permet aux utilisateurs non authentifiés de :
 * - Créer des incidents
 * - Consulter leurs incidents
 * - Modifier leurs incidents
 * - Suivre l'évolution de leurs incidents
 * 
 * Le token est stocké dans localStorage et persiste entre les sessions.
 * Si l'utilisateur crée un compte plus tard, il peut lier ses incidents
 * anonymes à son nouveau compte via l'endpoint /incidents/link-anonymous
 */

const ANONYMOUS_TOKEN_KEY = 'anonymousToken';

/**
 * Génère un UUID v4
 * Format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Valide le format d'un UUID v4
 */
function isValidUUID(token: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(token);
}

/**
 * Récupère le token anonyme depuis localStorage
 * Si aucun token n'existe, en génère un nouveau et le stocke
 */
export function getAnonymousToken(): string {
  if (typeof window === 'undefined') {
    return '';
  }

  let token = localStorage.getItem(ANONYMOUS_TOKEN_KEY);

  if (!token || !isValidUUID(token)) {
    token = generateUUID();
    localStorage.setItem(ANONYMOUS_TOKEN_KEY, token);
  }

  return token;
}

/**
 * Supprime le token anonyme du localStorage
 * Utile après la liaison des incidents à un compte utilisateur
 */
export function clearAnonymousToken(): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(ANONYMOUS_TOKEN_KEY);
}

/**
 * Vérifie si un token anonyme existe
 */
export function hasAnonymousToken(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const token = localStorage.getItem(ANONYMOUS_TOKEN_KEY);
  return token !== null && isValidUUID(token);
}

