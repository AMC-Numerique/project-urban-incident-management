import prisma from '../../shared/prisma';
import logger from '../../shared/logger';
import { Incident } from '@prisma/client';

/**
 * Service de détection des doublons d'incidents
 * 
 * Ce service implémente un algorithme de détection automatique des incidents dupliqués
 * basé sur :
 * - Distance géographique (rayon de proximité)
 * - Similarité textuelle (titre et description)
 * - Type d'incident
 * 
 * Les doublons détectés sont stockés dans la table incident_duplicates avec un score
 * de similarité permettant de classer les doublons par ordre de pertinence.
 */
class DuplicateService {
  /**
   * Rayon de recherche de doublons en kilomètres
   * Par défaut : 100 mètres (0.1 km)
   */
  private readonly DUPLICATE_RADIUS_KM = 0.1;

  /**
   * Seuil de similarité textuelle minimum pour considérer deux incidents comme doublons
   * Valeur entre 0 et 1 (0.7 = 70% de similarité)
   */
  private readonly TEXT_SIMILARITY_THRESHOLD = 0.7;

  /**
   * Calculer la distance entre deux points géographiques (formule de Haversine)
   * Retourne la distance en kilomètres
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
  }

  /**
   * Convertir des degrés en radians
   */
  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  /**
   * Calculer la similarité textuelle entre deux chaînes
   * Utilise l'algorithme de Jaro-Winkler simplifié
   * Retourne un score entre 0 et 1
   */
  private calculateTextSimilarity(text1: string, text2: string): number {
    const str1 = text1.toLowerCase().trim();
    const str2 = text2.toLowerCase().trim();

    if (str1 === str2) {
      return 1.0;
    }

    if (str1.length === 0 || str2.length === 0) {
      return 0.0;
    }

    // Calcul de la distance de Levenshtein simplifiée
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) {
      return 1.0;
    }

    const distance = this.levenshteinDistance(longer, shorter);
    const similarity = (longer.length - distance) / longer.length;

    return similarity;
  }

  /**
   * Calculer la distance de Levenshtein entre deux chaînes
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Calculer un score de similarité global entre deux incidents
   * 
   * Le score combine :
   * - Similarité géographique (40%)
   * - Similarité textuelle du titre (30%)
   * - Similarité textuelle de la description (30%)
   * 
   * Retourne un score entre 0 et 1
   */
  private calculateSimilarityScore(incident1: Incident, incident2: Incident): number {
    // Distance géographique
    const distance = this.calculateDistance(
      incident1.latitude,
      incident1.longitude,
      incident2.latitude,
      incident2.longitude
    );

    // Score géographique : plus la distance est faible, plus le score est élevé
    // Normalisé entre 0 et 1
    const geoScore = Math.max(0, 1 - distance / this.DUPLICATE_RADIUS_KM);
    const normalizedGeoScore = Math.min(1, geoScore);

    // Similarité textuelle du titre
    const titleSimilarity = this.calculateTextSimilarity(incident1.title, incident2.title);

    // Similarité textuelle de la description
    const descSimilarity = this.calculateTextSimilarity(
      incident1.description,
      incident2.description
    );

    // Score global pondéré
    const globalScore =
      normalizedGeoScore * 0.4 + titleSimilarity * 0.3 + descSimilarity * 0.3;

    return globalScore;
  }

  /**
   * Détecter les doublons pour un incident donné
   * 
   * Recherche les incidents similaires dans un rayon défini et avec une similarité
   * textuelle suffisante. Les doublons détectés sont enregistrés dans la base de données.
   * 
   * @param incidentId - ID de l'incident à analyser
   * @returns Liste des doublons détectés avec leurs scores de similarité
   */
  async detectDuplicates(incidentId: string) {
    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new Error('Incident non trouvé');
    }

    // Rechercher les incidents proches géographiquement
    // Utilisation d'une requête brute pour calculer la distance
    const nearbyIncidents = await prisma.$queryRaw<Incident[]>`
      SELECT *
      FROM incidents
      WHERE id != ${incidentId}
        AND type = ${incident.type}
        AND (
          6371 * acos(
            cos(radians(${incident.latitude})) *
            cos(radians(latitude)) *
            cos(radians(longitude) - radians(${incident.longitude})) +
            sin(radians(${incident.latitude})) *
            sin(radians(latitude))
          )
        ) <= ${this.DUPLICATE_RADIUS_KM}
    `;

    const duplicates: Array<{
      incidentId: string;
      duplicatedIncidentId: string;
      similarityScore: number;
    }> = [];

    // Analyser chaque incident proche
    for (const nearbyIncident of nearbyIncidents) {
      const similarityScore = this.calculateSimilarityScore(incident, nearbyIncident);

      // Ne garder que les incidents avec un score de similarité suffisant
      if (similarityScore >= this.TEXT_SIMILARITY_THRESHOLD) {
        duplicates.push({
          incidentId,
          duplicatedIncidentId: nearbyIncident.id,
          similarityScore,
        });
      }
    }

    // Enregistrer les doublons dans la base de données
    const savedDuplicates = [];

    for (const duplicate of duplicates) {
      try {
        const saved = await prisma.incidentDuplicate.upsert({
          where: {
            incidentId_duplicatedIncidentId: {
              incidentId: duplicate.incidentId,
              duplicatedIncidentId: duplicate.duplicatedIncidentId,
            },
          },
          update: {
            similarityScore: duplicate.similarityScore,
          },
          create: {
            incidentId: duplicate.incidentId,
            duplicatedIncidentId: duplicate.duplicatedIncidentId,
            similarityScore: duplicate.similarityScore,
          },
        });

        savedDuplicates.push(saved);
      } catch (error) {
        logger.error(`Erreur lors de l'enregistrement du doublon:`, error);
      }
    }

    logger.info(
      `${savedDuplicates.length} doublon(s) détecté(s) pour l'incident ${incidentId}`
    );

    return savedDuplicates;
  }

  /**
   * Récupérer les doublons d'un incident
   */
  async getDuplicates(incidentId: string) {
    const duplicates = await prisma.incidentDuplicate.findMany({
      where: {
        OR: [
          { incidentId },
          { duplicatedIncidentId: incidentId },
        ],
        merged: false,
      },
      include: {
        incident: {
          select: {
            id: true,
            title: true,
            description: true,
            type: true,
            status: true,
            latitude: true,
            longitude: true,
            createdAt: true,
          },
        },
        duplicatedIncident: {
          select: {
            id: true,
            title: true,
            description: true,
            type: true,
            status: true,
            latitude: true,
            longitude: true,
            createdAt: true,
          },
        },
      },
      orderBy: { similarityScore: 'desc' },
    });

    return duplicates;
  }

  /**
   * Marquer des incidents comme fusionnés
   */
  async markAsMerged(incidentId: string, duplicatedIncidentId: string) {
    await prisma.incidentDuplicate.updateMany({
      where: {
        OR: [
          {
            incidentId,
            duplicatedIncidentId,
          },
          {
            incidentId: duplicatedIncidentId,
            duplicatedIncidentId: incidentId,
          },
        ],
      },
      data: {
        merged: true,
      },
    });

    logger.info(
      `Incidents ${incidentId} et ${duplicatedIncidentId} marqués comme fusionnés`
    );
  }
}

export default new DuplicateService();

