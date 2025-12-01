export enum UserRole {
  CITIZEN = 'CITIZEN',
  AGENT = 'AGENT',
  ADMIN = 'ADMIN',
}

export enum IncidentStatus {
  NOUVEAU = 'NOUVEAU',
  EN_TRAITEMENT = 'EN_TRAITEMENT',
  RESOLU = 'RESOLU',
  FERME = 'FERME',
}

export enum IncidentType {
  NID_DE_POULE = 'NID_DE_POULE',
  LAMPADAIRE_CASSE = 'LAMPADAIRE_CASSE',
  TAG = 'TAG',
  DEPOT_SAUVAGE = 'DEPOT_SAUVAGE',
  AUTRE = 'AUTRE',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt?: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  type: IncidentType;
  status: IncidentStatus;
  latitude: number;
  longitude: number;
  address?: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  createdBy: User;
  assignedTo?: User;
  comments?: Comment[];
  _count?: {
    comments: number;
  };
}

export interface Comment {
  id: string;
  content: string;
  isInternal: boolean;
  createdAt: string;
  author: User;
}

export interface Statistics {
  totalIncidents: number;
  incidentsByStatus: Record<IncidentStatus, number>;
  incidentsByType: Record<IncidentType, number>;
  averageResolutionTime: number | null;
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

