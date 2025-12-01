FROM node:18-alpine

# Installer OpenSSL pour Prisma
RUN apk add --no-cache openssl1.1-compat

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./
COPY prisma ./prisma/

# Installer les dépendances
RUN npm ci

# Générer le client Prisma
RUN npx prisma generate

# Copier le reste du code
COPY . .

# Build TypeScript
RUN npm run build

# Exposer le port
EXPOSE 3001

# Commande par défaut (sera override par docker-compose pour le dev)
CMD ["npm", "start"]

