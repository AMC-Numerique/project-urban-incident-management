# 🔧 Guide de Dépannage

## Erreur 404 sur /register

Cette erreur est généralement causée par :
1. **Cache du navigateur** - Solution : Rafraîchir avec `Cmd+Shift+R` (Mac) ou `Ctrl+Shift+R` (Windows)
2. **Service Worker** - Solution : Désinscrire dans DevTools > Application > Service Workers
3. **Next.js en cours de compilation** - Attendre que la compilation soit terminée

## Erreur lors de l'inscription

### Vérifier que la base de données est initialisée

```bash
# Vérifier le statut
docker compose exec backend npx prisma migrate status

# Si pas de migrations, initialiser
docker compose exec backend npx prisma db push
```

### Vérifier que le backend répond

```bash
# Tester l'endpoint d'inscription
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test1234","firstName":"Test","lastName":"User"}'
```

### Vérifier les logs

```bash
# Logs backend
docker compose logs backend --tail 50

# Logs frontend
docker compose logs frontend --tail 50
```

## Problèmes courants

### Backend ne démarre pas

1. Vérifier que PostgreSQL est démarré :
```bash
docker compose ps
```

2. Vérifier les variables d'environnement :
```bash
docker compose exec backend env | grep DATABASE_URL
```

### Frontend ne se connecte pas au backend

1. Vérifier que `NEXT_PUBLIC_API_URL` est correct dans `.env`
2. Vérifier que le backend écoute sur le port 3001 :
```bash
curl http://localhost:3001/health
```

### Erreurs Prisma

1. Régénérer le client Prisma :
```bash
docker compose exec backend npx prisma generate
```

2. Réinitialiser la base de données (⚠️ supprime toutes les données) :
```bash
docker compose exec backend npx prisma migrate reset
```

## Commandes utiles

```bash
# Redémarrer tous les services
docker compose restart

# Voir les logs en temps réel
docker compose logs -f

# Accéder au shell du backend
docker compose exec backend sh

# Accéder à Prisma Studio
docker compose exec backend npx prisma studio
# Puis ouvrir http://localhost:5555
```

