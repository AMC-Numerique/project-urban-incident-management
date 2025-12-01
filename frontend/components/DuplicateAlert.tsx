'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { IncidentDuplicate } from '@/lib/types';
import Link from 'next/link';

interface DuplicateAlertProps {
  incidentId: string;
}

/**
 * Composant pour afficher les alertes de doublons détectés
 * 
 * Affiche une liste des incidents similaires détectés automatiquement
 * par le système avec leur score de similarité.
 */
export default function DuplicateAlert({ incidentId }: DuplicateAlertProps) {
  const { data: duplicates, isLoading } = useQuery({
    queryKey: ['incident-duplicates', incidentId],
    queryFn: async () => {
      const response = await api.get(`/incidents/${incidentId}/duplicates`);
      return response.data.data as IncidentDuplicate[];
    },
    refetchInterval: 30000, // Rafraîchir toutes les 30 secondes
  });

  if (isLoading) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="animate-pulse flex items-center space-x-2">
          <div className="h-4 w-4 bg-blue-200 rounded"></div>
          <div className="h-4 w-32 bg-blue-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!duplicates || duplicates.length === 0) {
    return null;
  }

  // Filtrer les doublons non fusionnés et avec un score de similarité élevé
  const relevantDuplicates = duplicates
    .filter((d) => !d.merged && d.similarityScore >= 0.7)
    .slice(0, 3); // Limiter à 3 doublons les plus pertinents

  if (relevantDuplicates.length === 0) {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
      <div className="flex items-center space-x-2">
        <svg
          className="w-5 h-5 text-blue-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h4 className="font-semibold text-blue-900">Incidents similaires détectés</h4>
      </div>
      <p className="text-sm text-blue-800">
        Le système a détecté {relevantDuplicates.length} incident(s) similaire(s) dans la même zone.
      </p>
      <ul className="space-y-2">
        {relevantDuplicates.map((duplicate) => {
          const duplicateIncident =
            duplicate.incidentId === incidentId
              ? duplicate.duplicatedIncident
              : duplicate.incident;

          return (
            <li key={duplicate.id} className="bg-white rounded p-2 border border-blue-200">
              <Link
                href={`/incidents/${duplicateIncident.id}`}
                className="block hover:bg-blue-50 rounded p-2 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {duplicateIncident.title}
                    </p>
                    <p className="text-xs text-gray-500 line-clamp-1">
                      {duplicateIncident.description}
                    </p>
                  </div>
                  <div className="ml-2 text-right">
                    <span className="text-xs font-medium text-blue-600">
                      {Math.round(duplicate.similarityScore * 100)}%
                    </span>
                    <p className="text-xs text-gray-500">similitude</p>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

