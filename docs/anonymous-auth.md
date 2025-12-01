# Système d'Authentification Optionnelle avec Tokens Anonymes

## Vue d'ensemble

Le système d'authentification optionnelle permet aux utilisateurs de déclarer et gérer des incidents **sans créer de compte**. Un token anonyme unique (UUID v4) est généré automatiquement et stocké dans le localStorage du navigateur.

## Fonctionnement

### 1. Génération du Token Anonyme

Lorsqu'un utilisateur non authentifié accède à l'application, un token anonyme unique est automatiquement généré :

- **Format** : UUID v4 (ex: `123e4567-e89b-12d3-a456-426614174000`)
- **Stockage** : localStorage avec la clé `anonymousToken`
- **Persistance** : Le token persiste entre les sessions du navigateur
- **Génération** : Automatique au premier accès si aucun token n'existe

### 2. Création d'Incidents sans Compte

Les utilisateurs peuvent créer des incidents sans authentification :

1. Le token anonyme est automatiquement inclus dans les requêtes HTTP via le header `X-Anonymous-Token`
2. Le backend associe l'incident au token anonyme via le champ `anonymousToken` dans la base de données
3. Un utilisateur système anonyme (`anonymous@system.local`) est utilisé comme `createdById`

### 3. Consultation et Modification

Les utilisateurs anonymes peuvent :

- **Consulter leurs incidents** : Seuls les incidents associés à leur token anonyme sont visibles
- **Modifier leurs incidents** : Uniquement les incidents en statut `NOUVEAU` et associés à leur token
- **Suivre l'évolution** : Voir les changements de statut et les commentaires

### 4. Liaison avec un Compte Utilisateur

Lorsqu'un utilisateur anonyme crée un compte :

1. **Liaison automatique** : Après login ou register, tous les incidents associés au token anonyme sont automatiquement liés au nouveau compte
2. **Suppression du token** : Le token anonyme est supprimé du localStorage après liaison réussie
3. **Transfert de propriété** : Les incidents passent de l'utilisateur système anonyme au compte utilisateur réel

## Architecture Technique

### Backend

#### Schéma Prisma

```prisma
model Incident {
  // ... autres champs
  anonymousToken String? @unique
  // ...
}
```

#### Middleware `optionalAuth`

Le middleware `optionalAuth` gère deux modes d'authentification :

1. **Priorité 1** : Token JWT (utilisateur authentifié)
2. **Priorité 2** : Token anonyme (utilisateur non authentifié)

```typescript
// Header pour token anonyme
X-Anonymous-Token: 123e4567-e89b-12d3-a456-426614174000
```

#### Service Incidents

Le service incidents a été modifié pour :

- Accepter `anonymousToken` optionnel dans `create()`
- Filtrer par `anonymousToken` dans `search()`
- Vérifier les permissions par `anonymousToken` dans `findById()` et `update()`
- Fournir `linkAnonymousIncidents()` pour lier les incidents

#### Route de Liaison

```
POST /api/incidents/link-anonymous
Authorization: Bearer <JWT_TOKEN>
Body: { "anonymousToken": "..." }
```

### Frontend

#### Génération de Token

Le module `lib/anonymousToken.ts` fournit :

- `getAnonymousToken()` : Récupère ou génère un token
- `clearAnonymousToken()` : Supprime le token après liaison
- `hasAnonymousToken()` : Vérifie l'existence d'un token

#### Intercepteur Axios

L'intercepteur axios ajoute automatiquement :

- Le token JWT si l'utilisateur est authentifié
- Le token anonyme si l'utilisateur n'est pas authentifié

#### Liaison Automatique

Après login ou register, la fonction `linkAnonymousIncidents()` est appelée automatiquement pour transférer les incidents.

## Sécurité

### Validation

- **Format UUID v4** : Validation stricte du format du token anonyme
- **Isolation** : Les utilisateurs anonymes ne voient que leurs propres incidents
- **Permissions** : Les utilisateurs anonymes ne peuvent modifier que les incidents en statut `NOUVEAU`

### Limitations

- Les utilisateurs anonymes **ne peuvent pas** :
  - Assigner des incidents
  - Changer le statut des incidents
  - Supprimer des incidents
  - Accéder au dashboard

## Tests

Des tests unitaires et d'intégration couvrent :

- Génération et validation de tokens anonymes
- Création d'incidents avec token anonyme
- Consultation d'incidents filtrés par token
- Modification d'incidents avec vérification de permissions
- Liaison des incidents anonymes à un compte

## Utilisation

### Pour les Utilisateurs

1. **Sans compte** : Utilisez l'application normalement, un token anonyme est généré automatiquement
2. **Création de compte** : Vos incidents sont automatiquement liés à votre compte
3. **Consultation** : Vos incidents sont accessibles via votre token anonyme ou votre compte

### Pour les Développeurs

#### Backend

```typescript
// Créer un incident avec token anonyme
const incident = await incidentService.create(
  data,
  undefined, // createdById
  anonymousToken // token anonyme
);

// Lier les incidents anonymes
await incidentService.linkAnonymousIncidents(
  anonymousToken,
  userId
);
```

#### Frontend

```typescript
import { getAnonymousToken } from '@/lib/anonymousToken';

// Récupérer le token anonyme
const token = getAnonymousToken();

// Le token est automatiquement inclus dans les requêtes axios
```

## Migration

Pour appliquer les changements à la base de données :

```bash
cd backend
npx prisma migrate dev
```

La migration ajoute le champ `anonymousToken` à la table `incidents` avec un index unique.

