# Système de Validation Communautaire Intelligent (Crowd Checking)

## Vue d'ensemble

Le système de validation communautaire permet aux utilisateurs (connectés ou anonymes) de confirmer, infirmer ou enrichir un incident déclaré par d'autres personnes. Ce système utilise une logique métier intelligente pour améliorer la qualité des incidents et détecter automatiquement les doublons.

## Fonctionnalités principales

### 1. Validation d'incidents

Les utilisateurs peuvent :
- **Confirmer** un incident : indiquer qu'ils ont constaté le problème
- **Infirmer** un incident : indiquer que le problème n'existe pas ou plus
- **Ajouter un commentaire** : expliquer leur validation avec un commentaire optionnel (max 500 caractères)

### 2. Calcul automatique de priorité

Le système calcule automatiquement la priorité d'un incident en fonction des validations :
- Chaque **confirmation** augmente la priorité de **+1**
- Chaque **infirmation** diminue la priorité de **-1**
- La priorité minimale est **0** (ne peut pas être négative)

### 3. Règles métier automatiques

Le système applique automatiquement des règles basées sur la priorité :

#### Seuil de vérification automatique
- **Seuil par défaut** : +5 confirmations
- **Action** : L'incident passe automatiquement en statut "EN_TRAITEMENT"
- **Configuration** : Modifiable via la table `configuration` (clé `AUTO_VERIFY_THRESHOLD`)

#### Seuil de revalidation
- **Seuil par défaut** : -3 infirmations
- **Action** : L'incident nécessite une revalidation (log d'avertissement)
- **Configuration** : Modifiable via la table `configuration` (clé `REVALIDATE_THRESHOLD`)

### 4. Détection automatique de doublons

Le système détecte automatiquement les incidents similaires en utilisant :
- **Distance géographique** : Rayon de recherche de 100 mètres par défaut
- **Similarité textuelle** : Comparaison du titre et de la description (algorithme de Levenshtein)
- **Type d'incident** : Seuls les incidents du même type sont comparés

Les doublons sont stockés avec un **score de similarité** (0 à 1) permettant de classer les doublons par ordre de pertinence.

## Architecture technique

### Base de données

#### Table `incident_validations`
Stocke les validations communautaires :
- `id` : UUID
- `type` : `CONFIRMED` ou `DENIED`
- `comment` : Commentaire optionnel (max 500 caractères)
- `incidentId` : ID de l'incident validé
- `userId` : ID de l'utilisateur authentifié (optionnel)
- `anonymousToken` : Token anonyme UUID v4 (optionnel)
- Contrainte unique : `(incidentId, userId, anonymousToken)`

#### Table `incident_duplicates`
Stocke les relations de doublons détectés :
- `id` : UUID
- `incidentId` : ID de l'incident original
- `duplicatedIncidentId` : ID de l'incident dupliqué
- `similarityScore` : Score de similarité (0 à 1)
- `merged` : Indique si les incidents ont été fusionnés
- Contrainte unique : `(incidentId, duplicatedIncidentId)`

#### Table `configuration`
Stocke les paramètres configurables :
- `key` : Clé de configuration (ex: `AUTO_VERIFY_THRESHOLD`)
- `value` : Valeur (string)
- `updatedBy` : ID de l'utilisateur qui a modifié la configuration

#### Champ `priority` dans `incidents`
- Type : `Int`
- Valeur par défaut : `0`
- Calculé dynamiquement selon les validations

### Backend

#### Services

**`ValidationService`** (`backend/src/modules/validation/validation.service.ts`)
- `createOrUpdate()` : Créer ou mettre à jour une validation
- `getByIncidentId()` : Récupérer toutes les validations d'un incident
- `getUserValidation()` : Récupérer la validation d'un utilisateur
- `delete()` : Supprimer une validation
- `calculateIncidentPriority()` : Calculer la priorité d'un incident
- `applyPriorityRules()` : Appliquer les règles métier basées sur la priorité

**`DuplicateService`** (`backend/src/modules/duplicate/duplicate.service.ts`)
- `detectDuplicates()` : Détecter les doublons d'un incident
- `getDuplicates()` : Récupérer les doublons d'un incident
- `markAsMerged()` : Marquer des incidents comme fusionnés

#### Routes REST

**Validations**
- `POST /api/incidents/:id/validate` : Créer ou mettre à jour une validation
- `GET /api/incidents/:id/validations` : Récupérer toutes les validations
- `GET /api/incidents/:id/validations/me` : Récupérer ma validation
- `DELETE /api/validations/:id` : Supprimer une validation

**Doublons**
- `POST /api/incidents/:id/detect-duplicates` : Détecter les doublons
- `GET /api/incidents/:id/duplicates` : Récupérer les doublons
- `POST /api/incidents/:id/merge/:duplicateId` : Marquer comme fusionnés

### Frontend

#### Composants

**`ValidationButtons`** (`frontend/components/ValidationButtons.tsx`)
- Affiche les boutons "Confirmer" / "Infirmer"
- Affiche les statistiques de validation
- Permet d'ajouter un commentaire
- Affiche un avertissement si l'incident est suspect

**`DuplicateAlert`** (`frontend/components/DuplicateAlert.tsx`)
- Affiche les alertes de doublons détectés
- Liste les incidents similaires avec leur score de similarité
- Liens vers les incidents dupliqués

#### WebSockets

Le système utilise Socket.IO pour les mises à jour en temps réel :
- Événement `incident:validation-added` : Émis lorsqu'une validation est ajoutée
- Événement `incident:priority-changed` : Émis lorsque la priorité change
- Rooms : `incident:{incidentId}` pour cibler les mises à jour par incident

## Règles métier détaillées

### 1. Un utilisateur ne peut valider qu'une seule fois

Un utilisateur (authentifié ou anonyme) ne peut créer qu'une seule validation par incident. S'il tente de créer une nouvelle validation, la validation existante est mise à jour.

### 2. Modification de vote

Un utilisateur peut modifier son vote (ex: passer de "infirmé" à "confirmé"). La priorité de l'incident est recalculée automatiquement.

### 3. Priorité minimale

La priorité d'un incident ne peut pas être négative. Si le calcul donne une valeur négative, la priorité est fixée à 0.

### 4. Détection automatique de doublons

La détection de doublons est déclenchée automatiquement lors de la création d'un incident. Le processus s'exécute en arrière-plan pour ne pas bloquer la réponse.

## Utilisation

### Créer une validation

```typescript
// Utilisateur authentifié
POST /api/incidents/{incidentId}/validate
{
  "type": "CONFIRMED",
  "comment": "J'ai vu ce problème hier" // optionnel
}

// Utilisateur anonyme (header x-anonymous-token requis)
POST /api/incidents/{incidentId}/validate
Headers: {
  "x-anonymous-token": "uuid-v4-token"
}
{
  "type": "DENIED",
  "comment": "Le problème a été résolu" // optionnel
}
```

### Récupérer les validations

```typescript
GET /api/incidents/{incidentId}/validations

Response: {
  "success": true,
  "data": {
    "validations": [...],
    "statistics": {
      "confirmed": 5,
      "denied": 2,
      "total": 7
    }
  }
}
```

### Détecter les doublons

```typescript
POST /api/incidents/{incidentId}/detect-duplicates

Response: {
  "success": true,
  "data": {
    "incidentId": "...",
    "duplicates": [...],
    "count": 2
  }
}
```

## Configuration

Les seuils peuvent être modifiés via la table `configuration` :

```sql
-- Modifier le seuil de vérification automatique
INSERT INTO configuration (key, value, updated_by)
VALUES ('AUTO_VERIFY_THRESHOLD', '10', 'user-id')
ON CONFLICT (key) DO UPDATE SET value = '10', updated_by = 'user-id';

-- Modifier le seuil de revalidation
INSERT INTO configuration (key, value, updated_by)
VALUES ('REVALIDATE_THRESHOLD', '-5', 'user-id')
ON CONFLICT (key) DO UPDATE SET value = '-5', updated_by = 'user-id';
```

## Tests

Les tests couvrent :
- Création et mise à jour de validations
- Calcul de priorité
- Règles métier (seuils, changements de statut)
- Gestion utilisateurs authentifiés et anonymes
- Détection de doublons

Exécuter les tests :
```bash
cd backend
npm test -- validation.test.ts
```

## Sécurité

- **Rate limiting** : Les endpoints sont protégés par un rate limiter
- **Validation des données** : Utilisation de Zod pour valider les entrées
- **Authentification optionnelle** : Support utilisateurs authentifiés et anonymes via token UUID v4
- **Permissions** : Un utilisateur ne peut supprimer que ses propres validations

## Améliorations futures

- Notification par email à l'auteur lorsqu'un incident atteint le seuil de revalidation
- Interface d'administration pour gérer les doublons et fusionner les incidents
- Statistiques avancées sur les validations communautaires
- Système de réputation pour les validateurs

