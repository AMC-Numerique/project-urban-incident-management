'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ValidationType, IncidentValidation, ValidationStatistics } from '@/lib/types';
import { getAnonymousToken } from '@/lib/anonymousToken';
import { playSound } from '@/lib/sounds';

interface ValidationButtonsProps {
  incidentId: string;
  onValidationChange?: () => void;
}

/**
 * Composant pour la validation communautaire d'un incident
 * 
 * Permet aux utilisateurs (connectés ou anonymes) de :
 * - Confirmer un incident
 * - Infirmer un incident
 * - Ajouter un commentaire de validation
 * 
 * Affiche également les statistiques de validation en temps réel.
 */
export default function ValidationButtons({ incidentId, onValidationChange }: ValidationButtonsProps) {
  const [comment, setComment] = useState('');
  const [showCommentInput, setShowCommentInput] = useState(false);
  const queryClient = useQueryClient();

  // Récupérer les validations de l'incident
  const { data: validationsData, isLoading } = useQuery({
    queryKey: ['incident-validations', incidentId],
    queryFn: async () => {
      const response = await api.get(`/incidents/${incidentId}/validations`);
      return response.data.data as {
        validations: IncidentValidation[];
        statistics: ValidationStatistics;
      };
    },
  });

  // Récupérer la validation de l'utilisateur actuel
  const { data: myValidation } = useQuery({
    queryKey: ['my-validation', incidentId],
    queryFn: async () => {
      const response = await api.get(`/incidents/${incidentId}/validations/me`);
      return response.data.data as IncidentValidation | null;
    },
  });

  // Mutation pour créer ou mettre à jour une validation
  const validateMutation = useMutation({
    mutationFn: async (type: ValidationType) => {
      const data: any = { type };
      if (comment.trim()) {
        data.comment = comment.trim();
      }

      const response = await api.post(`/incidents/${incidentId}/validate`, data);
      return response.data.data as IncidentValidation;
    },
    onSuccess: (_, type) => {
      // Jouer un son selon le type de validation
      if (type === ValidationType.CONFIRMED) {
        playSound.validate();
      } else {
        playSound.deny();
      }
      queryClient.invalidateQueries({ queryKey: ['incident-validations', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['my-validation', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      setComment('');
      setShowCommentInput(false);
      onValidationChange?.();
    },
  });

  // Mutation pour supprimer une validation
  const deleteValidationMutation = useMutation({
    mutationFn: async () => {
      if (!myValidation) return;
      await api.delete(`/validations/${myValidation.id}`);
    },
    onSuccess: () => {
      playSound.delete();
      queryClient.invalidateQueries({ queryKey: ['incident-validations', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['my-validation', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      onValidationChange?.();
    },
  });

  const handleValidate = (type: ValidationType) => {
    playSound.click();
    validateMutation.mutate(type);
  };

  const handleRemoveValidation = () => {
    playSound.click();
    if (confirm('Voulez-vous retirer votre validation ?')) {
      deleteValidationMutation.mutate();
    }
  };

  const statistics = validationsData?.statistics || { confirmed: 0, denied: 0, total: 0 };
  const isLoadingStats = isLoading;

  return (
    <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">Validation communautaire</h3>

      {/* Statistiques */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-green-600 font-medium">✓ {statistics.confirmed}</span>
            <span className="text-gray-500">confirmations</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-red-600 font-medium">✗ {statistics.denied}</span>
            <span className="text-gray-500">infirmations</span>
          </div>
        </div>
        {isLoadingStats && (
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-200 border-t-primary-600"></div>
        )}
      </div>

      {/* Boutons de validation */}
      <div className="flex space-x-2">
        {!myValidation ? (
          <>
            <button
              onClick={() => handleValidate(ValidationType.CONFIRMED)}
              disabled={validateMutation.isPending}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {validateMutation.isPending ? '...' : '✓ Confirmer'}
            </button>
            <button
              onClick={() => handleValidate(ValidationType.DENIED)}
              disabled={validateMutation.isPending}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {validateMutation.isPending ? '...' : '✗ Infirmer'}
            </button>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">
                Vous avez{' '}
                <span
                  className={`font-medium ${
                    myValidation.type === ValidationType.CONFIRMED
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {myValidation.type === ValidationType.CONFIRMED ? 'confirmé' : 'infirmé'}
                </span>{' '}
                cet incident
              </span>
            </div>
            <button
              onClick={handleRemoveValidation}
              disabled={deleteValidationMutation.isPending}
              className="text-sm text-gray-500 hover:text-gray-700 underline disabled:opacity-50"
            >
              Retirer
            </button>
          </div>
        )}
      </div>

      {/* Commentaire optionnel */}
      {!myValidation && (
        <div>
          <button
            onClick={() => setShowCommentInput(!showCommentInput)}
            className="text-sm text-primary-600 hover:text-primary-700 underline"
          >
            {showCommentInput ? 'Masquer le commentaire' : 'Ajouter un commentaire (optionnel)'}
          </button>
          {showCommentInput && (
            <div className="mt-2">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ajoutez un commentaire pour expliquer votre validation..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">{comment.length}/500 caractères</p>
            </div>
          )}
        </div>
      )}

      {/* Afficher le commentaire de l'utilisateur s'il existe */}
      {myValidation?.comment && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-700">{myValidation.comment}</p>
        </div>
      )}

      {/* Avertissement si l'incident est suspect (plus d'infirmations que de confirmations) */}
      {statistics.denied > statistics.confirmed && statistics.total > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-sm text-yellow-800">
            ⚠️ Cet incident a reçu plus d'infirmations que de confirmations. Il pourrait nécessiter une vérification.
          </p>
        </div>
      )}
    </div>
  );
}

