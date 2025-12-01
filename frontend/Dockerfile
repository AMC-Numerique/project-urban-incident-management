FROM node:18-alpine

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm ci

# Copier le reste du code
COPY . .

# Exposer le port
EXPOSE 3000

# Commande par défaut (sera override par docker-compose pour le dev)
CMD ["npm", "run", "dev"]

