import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = 'admin@example.com';
  const password = 'admin123';
  const firstName = 'Admin';
  const lastName = 'User';

  // Vérifier si l'utilisateur existe déjà
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    console.log('❌ Un utilisateur avec cet email existe déjà');
    process.exit(1);
  }

  // Hasher le mot de passe
  const hashedPassword = await bcrypt.hash(password, 12);

  // Créer l'utilisateur admin
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: UserRole.ADMIN,
    },
  });

  console.log('✅ Utilisateur admin créé avec succès!');
  console.log('');
  console.log('📧 Email:', email);
  console.log('🔑 Mot de passe:', password);
  console.log('👤 Rôle:', user.role);
  console.log('');
  console.log('Vous pouvez maintenant vous connecter sur http://localhost:3000/login');
}

createAdmin()
  .catch((error) => {
    console.error('❌ Erreur:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

