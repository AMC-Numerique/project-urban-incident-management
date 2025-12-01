# Guide de Déploiement

## Déploiement Local avec Docker

### Prérequis

- Docker et Docker Compose installés
- Git

### Étapes

1. **Cloner le repository**
```bash
git clone <repository-url>
cd project-urban-incident-management
```

2. **Configurer les variables d'environnement**
```bash
cp .env.example .env
# Éditer .env avec vos valeurs
```

3. **Lancer les services**
```bash
docker compose build
docker compose up
```

4. **Initialiser la base de données**
```bash
# Dans un autre terminal
docker compose exec backend npx prisma migrate dev
```

5. **Accéder à l'application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Prisma Studio: `docker compose exec backend npx prisma studio`

## Déploiement en Production

### Backend

1. **Build de l'image Docker**
```bash
cd backend
docker build -t urban-incidents-backend:latest .
```

2. **Variables d'environnement**
Créer un fichier `.env` avec:
- `DATABASE_URL`: URL de la base de données PostgreSQL
- `JWT_SECRET`: Clé secrète JWT (générer avec `openssl rand -base64 32`)
- `JWT_REFRESH_SECRET`: Clé secrète refresh token
- `NODE_ENV=production`
- `FRONTEND_URL`: URL du frontend
- `WEBHOOK_URL`: URL du webhook (optionnel)

3. **Lancer le conteneur**
```bash
docker run -d \
  --name urban-incidents-backend \
  -p 3001:3001 \
  --env-file .env \
  urban-incidents-backend:latest
```

### Frontend

1. **Build de l'image Docker**
```bash
cd frontend
docker build -t urban-incidents-frontend:latest .
```

2. **Variables d'environnement**
Créer un fichier `.env.production` avec:
- `NEXT_PUBLIC_API_URL`: URL de l'API backend

3. **Lancer le conteneur**
```bash
docker run -d \
  --name urban-incidents-frontend \
  -p 3000:3000 \
  --env-file .env.production \
  urban-incidents-frontend:latest
```

### Base de données

Utiliser un service PostgreSQL géré (AWS RDS, Google Cloud SQL, etc.) ou déployer avec Docker:

```bash
docker run -d \
  --name urban-incidents-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=<secure-password> \
  -e POSTGRES_DB=urban_incidents \
  -v postgres_data:/var/lib/postgresql/data \
  postgres:15-alpine
```

### Migrations

Exécuter les migrations Prisma:
```bash
docker compose exec backend npx prisma migrate deploy
```

## Déploiement sur Cloud

### Vercel (Frontend)

1. Connecter le repository GitHub
2. Configurer les variables d'environnement
3. Déployer automatiquement

### Railway / Render (Backend)

1. Connecter le repository
2. Configurer les variables d'environnement
3. Définir la commande de build: `cd backend && npm install && npm run build`
4. Définir la commande de start: `cd backend && npm start`

### AWS / Google Cloud

Utiliser des services comme:
- **ECS / Cloud Run**: Pour les conteneurs
- **RDS / Cloud SQL**: Pour PostgreSQL
- **S3 / Cloud Storage**: Pour les images

## Sécurité en Production

1. **HTTPS**: Utiliser un reverse proxy (Nginx, Traefik) avec certificats SSL
2. **Secrets**: Utiliser un gestionnaire de secrets (AWS Secrets Manager, etc.)
3. **Rate Limiting**: Configurer selon vos besoins
4. **CORS**: Restreindre les origines autorisées
5. **Database**: Utiliser des connexions sécurisées (SSL)

## Monitoring

- **Logs**: Winston logs → CloudWatch / Stackdriver
- **Health Checks**: Endpoint `/health` pour monitoring
- **Metrics**: Intégrer Prometheus / Datadog si nécessaire

## Backup

Configurer des backups automatiques de la base de données PostgreSQL selon votre fournisseur.

