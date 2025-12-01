# 🏙️ Plateforme de Gestion d'Incidents Urbains

Application full-stack complète pour la déclaration et la gestion d'incidents urbains (nids-de-poule, lampadaires cassés, tags, dépôts sauvages, etc.).

## 🚀 Démarrage Rapide

### Prérequis

- Docker et Docker Compose installés
- Node.js 18+ (pour le développement local sans Docker)

### Installation et Lancement

```bash
# 1. Cloner le repository
git clone <votre-repo>
cd project-urban-incident-management

# 2. Copier le fichier d'environnement
cp .env.example .env

# 3. Lancer avec Docker (recommandé)
docker compose build
docker compose up

# Ou en arrière-plan
docker compose up -d
```

L'application sera accessible sur :
- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:3001
- **Base de données** : localhost:5432

### Développement Local (sans Docker)

```bash
# Backend
cd backend
npm install
npx prisma migrate dev
npm run dev

# Frontend (dans un autre terminal)
cd frontend
npm install
npm run dev
```

## 📋 Fonctionnalités

### Pour les Citoyens
- ✅ Déclaration d'incidents avec géolocalisation
- ✅ Suivi de l'état de traitement
- ✅ Consultation de la carte interactive
- ✅ Mode offline-first (synchronisation automatique)

### Pour les Agents Municipaux
- ✅ Dashboard statistique en temps réel
- ✅ Assignation d'incidents
- ✅ Gestion des statuts (Nouveau → En traitement → Résolu)
- ✅ Commentaires internes
- ✅ Recherche et filtres avancés
- ✅ Notifications WebSocket en temps réel

### Pour les Administrateurs
- ✅ Gestion des utilisateurs et rôles
- ✅ Accès à toutes les fonctionnalités agents
- ✅ Audit des actions sensibles

## 🏗️ Architecture

```
project-urban-incident-management/
├── backend/                 # API Node.js + Express + TypeScript
│   ├── src/
│   │   ├── modules/        # Modules DDD (incident, user, auth)
│   │   ├── shared/         # Utilitaires partagés
│   │   ├── config/         # Configuration
│   │   └── server.ts       # Point d'entrée
│   ├── prisma/             # Schéma Prisma + migrations
│   └── tests/              # Tests Jest
├── frontend/               # Next.js App Router
│   ├── app/                # Pages et routes
│   ├── components/         # Composants React
│   ├── lib/                # Utilitaires et hooks
│   └── public/             # Assets statiques
├── docs/                   # Documentation complète
└── docker-compose.yml      # Configuration Docker
```

## 🛠️ Stack Technique

### Backend
- **Runtime** : Node.js 18+
- **Framework** : Express.js
- **Language** : TypeScript
- **ORM** : Prisma
- **Base de données** : PostgreSQL
- **Authentification** : JWT (access + refresh tokens)
- **Validation** : Zod
- **Logs** : Winston
- **Temps réel** : Socket.IO
- **Tests** : Jest

### Frontend
- **Framework** : Next.js 14 (App Router)
- **Language** : TypeScript
- **Styling** : TailwindCSS
- **Cartes** : Leaflet / Mapbox
- **State Management** : React Query
- **Offline** : Service Worker + IndexedDB
- **Tests** : Playwright

### Infrastructure
- **Containerisation** : Docker + Docker Compose
- **CI/CD** : GitHub Actions
- **Base de données** : PostgreSQL 15

## 📚 Documentation

- [Documentation API](./docs/api.md) - Tous les endpoints disponibles
- [Architecture Technique](./docs/architecture.md) - Détails de l'architecture
- [Guide de Déploiement](./docs/deployment.md) - Instructions de déploiement

## 🧪 Tests

```bash
# Tests backend
cd backend
npm test

# Tests frontend
cd frontend
npm test

# Tests e2e
cd frontend
npm run test:e2e
```

## 🔐 Sécurité

- Authentification JWT avec refresh tokens
- Rate limiting sur les endpoints sensibles
- Validation stricte avec Zod
- Middleware d'audit pour actions sensibles
- Protection CORS configurée

## 📝 Variables d'Environnement

Voir `.env.example` pour la liste complète des variables nécessaires.

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 👥 Auteurs

Équipe de développement AMC Numérique

---

**Note** : Ce projet est conçu pour être un exemple professionnel de développement full-stack moderne avec toutes les bonnes pratiques.

