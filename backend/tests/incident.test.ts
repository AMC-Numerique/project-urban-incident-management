import { PrismaClient } from '@prisma/client';
import incidentService from '../src/modules/incident/incident.service';
import { IncidentType, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

describe('Incident Service', () => {
  let testUserId: string;
  let testIncidentId: string;

  beforeAll(async () => {
    // Créer un utilisateur de test
    const user = await prisma.user.create({
      data: {
        email: 'test-incident@example.com',
        password: 'hashedpassword',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.CITIZEN,
      },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    // Nettoyer
    await prisma.incident.deleteMany({ where: { createdById: testUserId } });
    await prisma.user.delete({ where: { id: testUserId } });
    await prisma.$disconnect();
  });

  describe('create', () => {
    it('devrait créer un nouvel incident', async () => {
      const incident = await incidentService.create(
        {
          title: 'Test Incident',
          description: 'Description du test incident',
          type: IncidentType.NID_DE_POULE,
          latitude: 48.8566,
          longitude: 2.3522,
        },
        testUserId
      );

      expect(incident).toBeDefined();
      expect(incident.title).toBe('Test Incident');
      testIncidentId = incident.id;
    });
  });

  describe('findById', () => {
    it('devrait récupérer un incident par ID', async () => {
      const incident = await incidentService.findById(
        testIncidentId,
        UserRole.CITIZEN,
        testUserId
      );

      expect(incident).toBeDefined();
      expect(incident.id).toBe(testIncidentId);
    });
  });
});

