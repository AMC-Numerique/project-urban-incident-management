# Documentation API

## Base URL

```
http://localhost:3001/api
```

## Authentification

La plupart des endpoints nécessitent une authentification via JWT. Inclure le token dans le header :

```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentification

#### POST /auth/register

Inscription d'un nouvel utilisateur.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "CITIZEN" // Optionnel, par défaut CITIZEN
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "CITIZEN"
    },
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### POST /auth/login

Connexion d'un utilisateur.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### POST /auth/refresh

Rafraîchir un access token.

**Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

#### GET /auth/me

Récupérer les informations de l'utilisateur connecté.

**Headers:** `Authorization: Bearer <token>`

### Incidents

#### POST /incidents

Créer un nouvel incident.

**Body:**
```json
{
  "title": "Nid de poule",
  "description": "Grand nid de poule sur la route",
  "type": "NID_DE_POULE",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "address": "123 Rue Example",
  "images": ["https://example.com/image.jpg"]
}
```

**Types d'incidents:**
- `NID_DE_POULE`
- `LAMPADAIRE_CASSE`
- `TAG`
- `DEPOT_SAUVAGE`
- `AUTRE`

#### GET /incidents

Rechercher et filtrer les incidents.

**Query Parameters:**
- `page` (number): Numéro de page (défaut: 1)
- `limit` (number): Nombre d'éléments par page (défaut: 20)
- `status` (string): Filtrer par statut
- `type` (string): Filtrer par type
- `search` (string): Recherche textuelle
- `assignedToId` (string): Filtrer par agent assigné
- `createdById` (string): Filtrer par créateur
- `minLat`, `maxLat`, `minLng`, `maxLng` (number): Filtre géographique

#### GET /incidents/:id

Récupérer un incident par ID.

#### PUT /incidents/:id

Mettre à jour un incident.

**Body:** (tous les champs sont optionnels)
```json
{
  "title": "Nouveau titre",
  "description": "Nouvelle description",
  "type": "LAMPADAIRE_CASSE",
  "address": "Nouvelle adresse"
}
```

#### POST /incidents/:id/assign

Assigner un incident à un agent (AGENT/ADMIN uniquement).

**Body:**
```json
{
  "assignedToId": "user_uuid"
}
```

#### POST /incidents/:id/status

Changer le statut d'un incident (AGENT/ADMIN uniquement).

**Body:**
```json
{
  "status": "EN_TRAITEMENT"
}
```

**Statuts possibles:**
- `NOUVEAU`
- `EN_TRAITEMENT`
- `RESOLU`
- `FERME`

#### DELETE /incidents/:id

Supprimer un incident (ADMIN uniquement).

### Commentaires

#### POST /incidents/:incidentId/comments

Créer un commentaire sur un incident.

**Body:**
```json
{
  "content": "Commentaire sur l'incident",
  "isInternal": false // true pour commentaire interne (AGENT/ADMIN uniquement)
}
```

#### GET /incidents/:incidentId/comments

Récupérer tous les commentaires d'un incident.

#### DELETE /comments/:id

Supprimer un commentaire.

### Statistiques

#### GET /statistics/global

Récupérer les statistiques globales (AGENT/ADMIN uniquement).

**Response:**
```json
{
  "success": true,
  "data": {
    "totalIncidents": 150,
    "incidentsByStatus": {
      "NOUVEAU": 50,
      "EN_TRAITEMENT": 30,
      "RESOLU": 60,
      "FERME": 10
    },
    "incidentsByType": {
      "NID_DE_POULE": 40,
      "LAMPADAIRE_CASSE": 30,
      "TAG": 20,
      "DEPOT_SAUVAGE": 35,
      "AUTRE": 25
    },
    "averageResolutionTime": 48.5,
    "topZones": [
      { "zone": "48.85,2.35", "count": 15 }
    ],
    "recentActivity": {
      "last24h": 5,
      "last7d": 25,
      "last30d": 100
    }
  }
}
```

### Utilisateurs

#### GET /users

Récupérer tous les utilisateurs (ADMIN uniquement).

**Query Parameters:**
- `page` (number)
- `limit` (number)
- `role` (string): Filtrer par rôle

#### GET /users/:id

Récupérer un utilisateur par ID (ADMIN uniquement).

#### PUT /users/:id

Mettre à jour un utilisateur (ADMIN uniquement).

#### DELETE /users/:id

Supprimer un utilisateur (ADMIN uniquement).

## Codes d'erreur

- `400` - Bad Request (validation échouée)
- `401` - Unauthorized (non authentifié ou token invalide)
- `403` - Forbidden (permissions insuffisantes)
- `404` - Not Found (ressource introuvable)
- `409` - Conflict (ressource déjà existante)
- `500` - Internal Server Error (erreur serveur)

## Rate Limiting

- API générale: 100 requêtes / 15 minutes
- Authentification: 5 requêtes / 15 minutes

