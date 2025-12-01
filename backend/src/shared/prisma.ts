import { PrismaClient } from '@prisma/client';

/**
 * Instance singleton du client Prisma
 * 
 * Utilisée dans toute l'application pour accéder à la base de données.
 * L'instance est réutilisée pour éviter la création de multiples connexions.
 */
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;

