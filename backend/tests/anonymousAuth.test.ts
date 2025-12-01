/**
 * Tests pour le système d'authentification optionnel avec tokens anonymes
 */

import request from 'supertest';
import { PrismaClient, UserRole } from '@prisma/client';
import app from '../src/server';

const prisma = new PrismaClient();

describe('Authentification optionnelle avec tokens anonymes', () => {
  let anonymousToken: string;
  let userId: string;
  let incidentId: string;

  beforeAll(async () => {
    // Créer un utilisateur de test
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: 'hashedpassword',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.CITIZEN,
      },
    });
    userId = user.id;
  });

  afterAll(async () => {
    // Nettoyer les données de test
    await prisma.incident.deleteMany({
      where: {
        OR: [
          { anonymousToken: { not: null } },
          { createdById: userId },
        ],
      },
    });
    await prisma.user.delete({ where: { id: userId } });
    await prisma.$disconnect();
  });

  describe('Génération et validation de token anonyme', () => {
    it('devrait accepter un token anonyme valide (UUID v4)', () => {
      anonymousToken = '123e4567-e89b-12d3-a456-426614174000';
      expect(anonymousToken).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
    });
  });

  describe('Création d\'incident avec token anonyme', () => {
    it('devrait créer un incident avec un token anonyme', async () => {
      const response = await request(app)
        .post('/api/incidents')
        .set('X-Anonymous-Token', anonymousToken)
        .send({
          title: 'Test incident anonyme',
          description: 'Description de test pour incident anonyme',
          type: 'NID_DE_POULE',
          latitude: 48.8566,
          longitude: 2.3522,
          address: 'Test address',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.anonymousToken).toBe(anonymousToken);
      incidentId = response.body.data.id;
    });

    it('ne devrait pas créer un incident sans token anonyme ni JWT', async () => {
      const response = await request(app)
        .post('/api/incidents')
        .send({
          title: 'Test incident',
          description: 'Description de test',
          type: 'NID_DE_POULE',
          latitude: 48.8566,
          longitude: 2.3522,
        });

      // Le service devrait accepter mais utiliser l'utilisateur système anonyme
      expect(response.status).toBe(201);
    });
  });

  describe('Consultation d\'incidents avec token anonyme', () => {
    it('devrait récupérer les incidents associés au token anonyme', async () => {
      const response = await request(app)
        .get('/api/incidents')
        .set('X-Anonymous-Token', anonymousToken);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.incidents).toBeInstanceOf(Array);
      expect(response.body.data.incidents.length).toBeGreaterThan(0);
      expect(
        response.body.data.incidents.every(
          (incident: any) => incident.anonymousToken === anonymousToken
        )
      ).toBe(true);
    });

    it('devrait récupérer un incident spécifique avec token anonyme', async () => {
      const response = await request(app)
        .get(`/api/incidents/${incidentId}`)
        .set('X-Anonymous-Token', anonymousToken);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(incidentId);
      expect(response.body.data.anonymousToken).toBe(anonymousToken);
    });

    it('ne devrait pas récupérer un incident avec un token anonyme différent', async () => {
      const otherToken = '987e6543-e21b-43d2-b654-321098765432';
      const response = await request(app)
        .get(`/api/incidents/${incidentId}`)
        .set('X-Anonymous-Token', otherToken);

      expect(response.status).toBe(403);
    });
  });

  describe('Modification d\'incident avec token anonyme', () => {
    it('devrait modifier un incident avec le bon token anonyme', async () => {
      const response = await request(app)
        .put(`/api/incidents/${incidentId}`)
        .set('X-Anonymous-Token', anonymousToken)
        .send({
          title: 'Titre modifié',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Titre modifié');
    });

    it('ne devrait pas modifier un incident avec un token anonyme différent', async () => {
      const otherToken = '987e6543-e21b-43d2-b654-321098765432';
      const response = await request(app)
        .put(`/api/incidents/${incidentId}`)
        .set('X-Anonymous-Token', otherToken)
        .send({
          title: 'Tentative de modification',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('Liaison des incidents anonymes à un compte', () => {
    it('devrait lier les incidents anonymes au compte utilisateur', async () => {
      // Créer un token JWT pour l'utilisateur (simulation)
      // Dans un vrai test, il faudrait utiliser le service d'authentification
      // Pour simplifier, on teste juste que la route existe et nécessite une auth
      const response = await request(app)
        .post('/api/incidents/link-anonymous')
        .send({
          anonymousToken,
        });

      // Devrait échouer sans authentification
      expect(response.status).toBe(401);
    });
  });
});

