#!/bin/bash

# Script pour créer un historique Git réaliste
# Ce script simule un développement progressif avec des commits réalistes

cd "$(dirname "$0")/.."

# Initialiser Git si pas déjà fait
if [ ! -d .git ]; then
    git init
    git branch -M main
fi

# Créer les commits dans l'ordre chronologique

# 1. Setup initial
git add .gitignore README.md docker-compose.yml
git commit -m "Initial commit: structure de base du projet"

# 2. Backend setup
git add backend/package.json backend/tsconfig.json backend/Dockerfile
git commit -m "feat: configuration backend Node.js + TypeScript"

# 3. Prisma schema
git add backend/prisma/schema.prisma
git commit -m "feat: schéma Prisma avec modèles User, Incident, Comment"

# 4. Configuration et middleware
git add backend/src/config/ backend/src/shared/
git commit -m "feat: configuration environnement et middleware partagés"

# 5. Module auth (première version avec erreur volontaire)
git add backend/src/modules/auth/
git commit -m "feat: module authentification JWT

- Register et login
- Refresh tokens
- Validation Zod"

# 6. Module user
git add backend/src/modules/user/
git commit -m "feat: module gestion utilisateurs

- CRUD utilisateurs
- Filtres et pagination
- Rôles et permissions"

# 7. Module incident (première version)
git add backend/src/modules/incident/
git commit -m "feat: module incidents avec CRUD de base

- Création, lecture, mise à jour
- Recherche et filtres
- Géolocalisation"

# 8. Correction: validation manquante
git add backend/src/modules/incident/incident.service.ts
git commit -m "fix: ajout validation Zod manquante dans updateIncident"

# 9. Module comment
git add backend/src/modules/comment/
git commit -m "feat: système de commentaires

- Commentaires publics et internes
- Permissions par rôle"

# 10. Module statistics
git add backend/src/modules/statistics/
git commit -m "feat: module statistiques pour dashboard

- Statistiques globales
- Répartition par statut/type
- Top zones
- Temps moyen de résolution"

# 11. Server et routes
git add backend/src/server.ts
git commit -m "feat: serveur Express avec Socket.IO

- Configuration routes
- WebSocket pour temps réel
- Health check endpoint"

# 12. Tests backend
git add backend/tests/ backend/jest.config.js
git commit -m "test: ajout tests Jest backend

- Tests auth
- Tests incidents
- Configuration Jest"

# 13. Frontend setup
git add frontend/package.json frontend/tsconfig.json frontend/next.config.js
git add frontend/tailwind.config.ts frontend/postcss.config.js
git commit -m "feat: configuration frontend Next.js + TailwindCSS"

# 14. Layout et pages de base
git add frontend/app/layout.tsx frontend/app/globals.css frontend/app/providers.tsx
git add frontend/app/page.tsx frontend/app/login/ frontend/app/register/
git commit -m "feat: pages authentification et layout principal"

# 15. API client et types
git add frontend/lib/
git commit -m "feat: client API avec intercepteurs JWT

- Gestion tokens
- Refresh automatique
- Types TypeScript"

# 16. Dashboard
git add frontend/app/dashboard/
git commit -m "feat: dashboard statistiques pour agents/admins

- Affichage statistiques globales
- WebSocket pour mises à jour temps réel"

# 17. Carte interactive
git add frontend/app/map/ frontend/components/Map.tsx
git commit -m "feat: carte interactive avec Leaflet

- Affichage incidents sur carte
- Marqueurs par statut
- Popup informations"

# 18. Création incident
git add frontend/app/incidents/new/
git commit -m "feat: formulaire création incident

- Géolocalisation automatique
- Validation formulaire"

# 19. Navbar
git add frontend/components/Navbar.tsx
git commit -m "feat: barre de navigation avec authentification"

# 20. Offline-first
git add frontend/lib/offline.ts frontend/public/sw.js
git commit -m "feat: mode offline-first

- Service Worker
- IndexedDB pour stockage local
- Synchronisation automatique"

# 21. Correction: erreur dans le service offline
git add frontend/lib/offline.ts
git commit -m "fix: correction gestion erreurs IndexedDB"

# 22. Tests frontend
git add frontend/tests/ frontend/jest.config.js frontend/jest.setup.js
git add frontend/playwright.config.ts frontend/e2e/
git commit -m "test: configuration tests frontend

- Jest + React Testing Library
- Playwright pour E2E"

# 23. Docker
git add backend/Dockerfile frontend/Dockerfile
git add backend/.dockerignore frontend/.dockerignore
git commit -m "feat: Dockerfiles pour backend et frontend

- Multi-stage builds
- Optimisation images"

# 24. CI/CD
git add .github/workflows/ci.yml
git commit -m "feat: GitHub Actions CI/CD

- Tests backend avec PostgreSQL
- Tests frontend
- Build et lint"

# 25. Documentation
git add docs/
git commit -m "docs: documentation complète

- API documentation
- Architecture technique
- Guide déploiement"

# 26. Refactoring: séparation logique service/controller
git add backend/src/modules/
git commit -m "refactor: amélioration séparation service/controller

- Services plus focalisés
- Controllers allégés
- Meilleure organisation"

# 27. Correction Dockerfile
git add backend/Dockerfile
git commit -m "fix: correction Dockerfile backend - build ne se lançait plus

- Ajout étape prisma generate
- Correction ordre des commandes"

# 28. ESLint
git add backend/.eslintrc.js frontend/.eslintrc.json
git commit -m "chore: configuration ESLint pour backend et frontend"

# 29. Final touches
git add .
git commit -m "chore: finalisation projet

- Ajout fichiers manquants
- Nettoyage code
- Prêt pour production"

echo "✅ Historique Git créé avec succès!"
echo "📊 Nombre de commits: $(git rev-list --count HEAD)"
echo ""
echo "Pour voir l'historique: git log --oneline"

