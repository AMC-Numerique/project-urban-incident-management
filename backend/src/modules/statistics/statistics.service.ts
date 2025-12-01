import { PrismaClient, IncidentStatus, IncidentType } from '@prisma/client';
import prisma from '../../shared/prisma';

interface GlobalStatistics {
  totalIncidents: number;
  incidentsByStatus: Record<IncidentStatus, number>;
  incidentsByType: Record<IncidentType, number>;
  averageResolutionTime: number | null; // en heures
  topZones: Array<{
    zone: string;
    count: number;
  }>;
  recentActivity: {
    last24h: number;
    last7d: number;
    last30d: number;
  };
}

class StatisticsService {
  /**
   * Calculer le temps moyen de résolution en heures
   */
  private async calculateAverageResolutionTime(): Promise<number | null> {
    const resolvedIncidents = await prisma.incident.findMany({
      where: {
        status: IncidentStatus.RESOLU,
        resolvedAt: { not: null },
      },
      select: {
        createdAt: true,
        resolvedAt: true,
      },
    });

    if (resolvedIncidents.length === 0) {
      return null;
    }

    const totalHours = resolvedIncidents.reduce((sum, incident) => {
      if (!incident.resolvedAt) return sum;
      const diffMs = incident.resolvedAt.getTime() - incident.createdAt.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      return sum + diffHours;
    }, 0);

    return totalHours / resolvedIncidents.length;
  }

  /**
   * Récupérer les statistiques globales
   */
  async getGlobalStatistics(): Promise<GlobalStatistics> {
    const [
      totalIncidents,
      incidentsByStatus,
      incidentsByType,
      averageResolutionTime,
      recentActivity,
    ] = await Promise.all([
      prisma.incident.count(),
      this.getIncidentsByStatus(),
      this.getIncidentsByType(),
      this.calculateAverageResolutionTime(),
      this.getRecentActivity(),
    ]);

    // Top zones (par nombre d'incidents dans une zone géographique approximative)
    const topZones = await this.getTopZones();

    return {
      totalIncidents,
      incidentsByStatus,
      incidentsByType,
      averageResolutionTime,
      topZones,
      recentActivity,
    };
  }

  /**
   * Récupérer la répartition par statut
   */
  private async getIncidentsByStatus(): Promise<Record<IncidentStatus, number>> {
    const statuses = Object.values(IncidentStatus);
    const counts = await Promise.all(
      statuses.map(async (status) => {
        const count = await prisma.incident.count({ where: { status } });
        return [status, count] as const;
      })
    );

    return Object.fromEntries(counts) as Record<IncidentStatus, number>;
  }

  /**
   * Récupérer la répartition par type
   */
  private async getIncidentsByType(): Promise<Record<IncidentType, number>> {
    const types = Object.values(IncidentType);
    const counts = await Promise.all(
      types.map(async (type) => {
        const count = await prisma.incident.count({ where: { type } });
        return [type, count] as const;
      })
    );

    return Object.fromEntries(counts) as Record<IncidentType, number>;
  }

  /**
   * Récupérer l'activité récente
   */
  private async getRecentActivity() {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [count24h, count7d, count30d] = await Promise.all([
      prisma.incident.count({ where: { createdAt: { gte: last24h } } }),
      prisma.incident.count({ where: { createdAt: { gte: last7d } } }),
      prisma.incident.count({ where: { createdAt: { gte: last30d } } }),
    ]);

    return {
      last24h: count24h,
      last7d: count7d,
      last30d: count30d,
    };
  }

  /**
   * Récupérer les zones avec le plus d'incidents
   * On groupe par coordonnées arrondies (zones de ~1km²)
   */
  private async getTopZones(limit = 10) {
    const incidents = await prisma.incident.findMany({
      select: {
        latitude: true,
        longitude: true,
        address: true,
      },
    });

    // Grouper par zone (arrondir à ~1km de précision)
    const zoneMap = new Map<string, number>();

    incidents.forEach((incident) => {
      // Arrondir à 2 décimales (~1km)
      const lat = Math.round(incident.latitude * 100) / 100;
      const lng = Math.round(incident.longitude * 100) / 100;
      const zoneKey = `${lat},${lng}`;

      zoneMap.set(zoneKey, (zoneMap.get(zoneKey) || 0) + 1);
    });

    // Convertir en tableau et trier
    const zones = Array.from(zoneMap.entries())
      .map(([zone, count]) => ({ zone, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

    return zones;
  }
}

export default new StatisticsService();

