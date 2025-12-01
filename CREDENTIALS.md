# 🔐 Identifiants de Test

## Compte Admin (à créer)

Pour créer un compte administrateur, exécutez :

```bash
# Dans le conteneur backend
docker compose exec backend npm run create-admin
```

**Identifiants par défaut :**
- 📧 **Email** : `admin@example.com`
- 🔑 **Mot de passe** : `admin123`
- 👤 **Rôle** : ADMIN

## Compte Agent (à créer)

Pour créer un compte agent, vous pouvez :
1. Vous inscrire via l'interface web (http://localhost:3000/register)
2. Puis modifier le rôle en base de données via Prisma Studio

## Compte Citoyen (à créer)

Créez un compte via l'interface web :
- Aller sur http://localhost:3000/register
- Remplir le formulaire
- Rôle par défaut : CITIZEN

## Accès Prisma Studio

Pour gérer les utilisateurs directement :

```bash
docker compose exec backend npx prisma studio
```

Puis ouvrir http://localhost:5555 dans votre navigateur.

## ⚠️ Important

**Changez ces mots de passe en production !** Ces identifiants sont uniquement pour le développement.

