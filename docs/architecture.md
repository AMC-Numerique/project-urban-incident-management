# Architecture Technique

## Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Pages      │  │  Components  │  │   Services   │     │
│  │  (App Router)│  │   (React)    │  │  (API Calls) │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                 │                  │             │
│         └─────────────────┼──────────────────┘             │
│                          │                                 │
│  ┌──────────────────────────────────────────┐             │
│  │     Service Worker + IndexedDB           │             │
│  │        (Offline-First)                    │             │
│  └──────────────────────────────────────────┘             │
└───────────────────────────┬───────────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │   REST API      │
                    │   (Express)     │
                    └───────┬─────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐  ┌───────▼────────┐  ┌───────▼────────┐
│   Modules      │  │   Socket.IO     │  │   Prisma       │
│  (DDD Light)   │  │  (WebSockets)   │  │   (ORM)        │
│                │  │                 │  │                │
│ - auth         │  │  Real-time      │  │  PostgreSQL    │
│ - user         │  │  Updates        │  │  Database      │
│ - incident     │  │                 │  │                │
│ - comment      │  │                 │  │                │
│ - statistics   │  │                 │  │                │
└────────────────┘  └─────────────────┘  └────────────────┘
```

## Backend Architecture

### Structure DDD (Domain-Driven Design) Légère

```
backend/
├── src/
│   ├── modules/              # Modules métier
│   │   ├── auth/
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   └── auth.routes.ts
│   │   ├── user/
│   │   ├── incident/
│   │   ├── comment/
│   │   └── statistics/
│   ├── shared/               # Code partagé
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── rateLimiter.ts
│   │   │   └── audit.ts
│   │   ├── errors.ts
│   │   └── logger.ts
│   ├── config/
│   │   └── env.ts
│   └── server.ts
└── prisma/
    └── schema.prisma
```

### Flux de données

1. **Requête HTTP** → Express Middleware
2. **Authentification** → JWT Verification
3. **Validation** → Zod Schemas
4. **Business Logic** → Service Layer
5. **Data Access** → Prisma ORM
6. **Response** → JSON

### Sécurité

- **JWT Authentication**: Access tokens (15min) + Refresh tokens (7d)
- **Rate Limiting**: Protection contre les abus
- **Input Validation**: Zod schemas
- **Audit Logging**: Enregistrement des actions sensibles
- **Role-Based Access Control**: CITIZEN, AGENT, ADMIN

### WebSockets (Socket.IO)

- Événements en temps réel pour les mises à jour d'incidents
- Rooms par incident pour les notifications ciblées
- Mise à jour automatique du dashboard

## Frontend Architecture

### Structure Next.js App Router

```
frontend/
├── app/
│   ├── layout.tsx           # Layout principal
│   ├── page.tsx             # Page d'accueil
│   ├── login/
│   ├── register/
│   ├── dashboard/           # Dashboard agents/admins
│   ├── map/                 # Carte interactive
│   └── incidents/
│       └── new/             # Création d'incident
├── components/
│   ├── Navbar.tsx
│   └── Map.tsx
├── lib/
│   ├── api.ts               # Client API avec intercepteurs
│   ├── types.ts             # Types TypeScript
│   └── offline.ts           # Gestion offline
└── public/
    └── sw.js                # Service Worker
```

### State Management

- **React Query**: Gestion du cache et synchronisation serveur
- **Local Storage**: Tokens JWT et données utilisateur
- **IndexedDB**: Stockage offline des incidents

### Offline-First

1. **Service Worker**: Cache des ressources statiques
2. **IndexedDB**: Stockage des incidents créés offline
3. **Synchronisation**: Upload automatique lors de la reconnexion

## Base de données

### Schéma Prisma

- **User**: Utilisateurs avec rôles
- **Incident**: Incidents avec géolocalisation
- **Comment**: Commentaires (publics/internes)
- **StatusHistory**: Historique des changements de statut
- **AuditLog**: Logs d'audit pour actions sensibles

### Relations

```
User 1──N Incident (createdBy)
User 1──N Incident (assignedTo)
Incident 1──N Comment
Incident 1──N StatusHistory
User 1──N AuditLog
```

## Déploiement

### Docker Compose

- **postgres**: Base de données PostgreSQL
- **backend**: API Express (hot reload en dev)
- **frontend**: Next.js (hot reload en dev)

### Variables d'environnement

Voir `.env.example` pour la liste complète.

## Tests

- **Backend**: Jest + Supertest (unitaires + e2e)
- **Frontend**: Jest + React Testing Library (unitaires)
- **E2E**: Playwright (tests d'intégration)

## CI/CD

GitHub Actions avec:
- Tests backend (avec DB de test)
- Tests frontend
- Build et lint
- Tests E2E Playwright

