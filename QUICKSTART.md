# 🚀 Guide de Démarrage Rapide

## Installation en 3 étapes

### 1. Configuration

```bash
# Copier le fichier d'environnement
cp .env.example .env

# Éditer .env si nécessaire (les valeurs par défaut fonctionnent pour le développement)
```

### 2. Lancer avec Docker

```bash
# Construire les images
docker compose build

# Démarrer tous les services
docker compose up

# Ou en arrière-plan
docker compose up -d
```

### 3. Initialiser la base de données

Dans un nouveau terminal :

```bash
# Créer les tables
docker compose exec backend npx prisma migrate dev

# (Optionnel) Ouvrir Prisma Studio pour voir les données
docker compose exec backend npx prisma studio
```

## Accès à l'application

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:3001
- **Prisma Studio** : http://localhost:5555 (après avoir lancé `prisma studio`)

## Créer un compte de test

1. Aller sur http://localhost:3000/register
2. Créer un compte citoyen
3. Ou créer un compte admin via Prisma Studio ou directement en base

## Comptes de test recommandés

Pour tester les différents rôles, vous pouvez créer des utilisateurs avec ces rôles :

- **CITIZEN** : Peut créer et voir ses propres incidents
- **AGENT** : Peut assigner, changer les statuts, voir tous les incidents
- **ADMIN** : Accès complet + gestion utilisateurs

## Commandes utiles

```bash
# Voir les logs
docker compose logs -f

# Arrêter les services
docker compose down

# Redémarrer un service spécifique
docker compose restart backend

# Accéder au shell du backend
docker compose exec backend sh

# Exécuter les tests backend
docker compose exec backend npm test

# Exécuter les tests frontend
docker compose exec frontend npm test
```

## Dépannage

### Le backend ne démarre pas

Vérifier que PostgreSQL est bien démarré :
```bash
docker compose ps
```

### Erreur de connexion à la base de données

Vérifier que la variable `DATABASE_URL` dans `.env` correspond à la configuration Docker.

### Le frontend ne se connecte pas au backend

Vérifier que `NEXT_PUBLIC_API_URL` dans `.env` est bien `http://localhost:3001/api`.

## Prochaines étapes

1. Explorer le dashboard (nécessite un compte AGENT ou ADMIN)
2. Créer un incident sur la carte
3. Tester le mode offline (désactiver le réseau dans DevTools)
4. Consulter la documentation complète dans `/docs`

## Support

Consulter la documentation :
- [README.md](./README.md) - Vue d'ensemble
- [docs/api.md](./docs/api.md) - Documentation API
- [docs/architecture.md](./docs/architecture.md) - Architecture technique
- [docs/deployment.md](./docs/deployment.md) - Guide de déploiement

