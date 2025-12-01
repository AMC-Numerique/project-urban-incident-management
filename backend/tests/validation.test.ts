import request from 'supertest';
import express from 'express';
import { PrismaClient, ValidationType } from '@prisma/client';
import prisma from '../src/shared/prisma';
import validationService from '../src/modules/validation/validation.service';
import { v4 as uuidv4 } from 'uuid';

/**
 * Tests unitaires et d'intégration pour le système de validation communautaire
 * 
 * Couvre :
 * - Création et mise à jour de validations
 * - Calcul de priorité
 * - Règles métier (seuils, changements de statut)
 * - Gestion utilisateurs authentifiés et anonymes
 */
describe('ValidationService', () => {
  let testUserId: string;
  let testIncidentId: string;
  let anonymousToken: string;

  beforeAll(async () => {
    // Créer un utilisateur de test
    const user = await prisma.user.create({
      data: {
        email: `test-${uuidv4()}@test.com`,
        password: 'hashedpassword',
        firstName: 'Test',
        lastName: 'User',
      },
    });
    testUserId = user.id;

    // Créer un incident de test
    const incident = await prisma.incident.create({
      data: {
        title: 'Test Incident',
        description: 'Test Description',
        type: 'NID_DE_POULE',
        latitude: 48.8566,
        longitude: 2.3522,
        createdById: testUserId,
        statusHistory: {
          create: {
            status: 'NOUVEAU',
            changedBy: testUserId,
          },
        },
      },
    });
    testIncidentId = incident.id;

    anonymousToken = uuidv4();
  });

  afterAll(async () => {
    // Nettoyer les données de test
    await prisma.incidentValidation.deleteMany({
      where: { incidentId: testIncidentId },
    });
    await prisma.incident.deleteMany({
      where: { id: testIncidentId },
    });
    await prisma.user.deleteMany({
      where: { id: testUserId },
    });
  });

  describe('createOrUpdate', () => {
    it('devrait créer une nouvelle validation pour un utilisateur authentifié', async () => {
      const validation = await validationService.createOrUpdate(
        testIncidentId,
        { type: ValidationType.CONFIRMED },
        testUserId
      );

      expect(validation).toBeDefined();
      expect(validation?.type).toBe(ValidationType.CONFIRMED);
      expect(validation?.userId).toBe(testUserId);
    });

    it('devrait créer une nouvelle validation pour un utilisateur anonyme', async () => {
      const validation = await validationService.createOrUpdate(
        testIncidentId,
        { type: ValidationType.DENIED },
        undefined,
        anonymousToken
      );

      expect(validation).toBeDefined();
      expect(validation?.type).toBe(ValidationType.DENIED);
      expect(validation?.anonymousToken).toBe(anonymousToken);
    });

    it('devrait mettre à jour une validation existante', async () => {
      // Créer une validation initiale
      await validationService.createOrUpdate(
        testIncidentId,
        { type: ValidationType.CONFIRMED },
        testUserId
      );

      // Mettre à jour la validation
      const updated = await validationService.createOrUpdate(
        testIncidentId,
        { type: ValidationType.DENIED },
        testUserId
      );

      expect(updated?.type).toBe(ValidationType.DENIED);
    });

    it('devrait rejeter une validation sans userId ni anonymousToken', async () => {
      await expect(
        validationService.createOrUpdate(testIncidentId, { type: ValidationType.CONFIRMED })
      ).rejects.toThrow();
    });
  });

  describe('calculateIncidentPriority', () => {
    it('devrait calculer correctement la priorité avec des confirmations', async () => {
      // Créer plusieurs validations de confirmation
      for (let i = 0; i < 3; i++) {
        await validationService.createOrUpdate(
          testIncidentId,
          { type: ValidationType.CONFIRMED },
          undefined,
          uuidv4()
        );
      }

      const incident = await prisma.incident.findUnique({
        where: { id: testIncidentId },
      });

      expect(incident?.priority).toBeGreaterThanOrEqual(3);
    });

    it('devrait calculer correctement la priorité avec des infirmations', async () => {
      // Créer plusieurs validations d'infirmation
      for (let i = 0; i < 2; i++) {
        await validationService.createOrUpdate(
          testIncidentId,
          { type: ValidationType.DENIED },
          undefined,
          uuidv4()
        );
      }

      const incident = await prisma.incident.findUnique({
        where: { id: testIncidentId },
      });

      // La priorité ne peut pas être négative (minimum 0)
      expect(incident?.priority).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getByIncidentId', () => {
    it('devrait récupérer toutes les validations d\'un incident', async () => {
      const result = await validationService.getByIncidentId(testIncidentId);

      expect(result).toBeDefined();
      expect(result.validations).toBeInstanceOf(Array);
      expect(result.statistics).toBeDefined();
      expect(result.statistics.total).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getUserValidation', () => {
    it('devrait récupérer la validation d\'un utilisateur authentifié', async () => {
      await validationService.createOrUpdate(
        testIncidentId,
        { type: ValidationType.CONFIRMED },
        testUserId
      );

      const validation = await validationService.getUserValidation(testIncidentId, testUserId);

      expect(validation).toBeDefined();
      expect(validation?.userId).toBe(testUserId);
    });

    it('devrait récupérer la validation d\'un utilisateur anonyme', async () => {
      const token = uuidv4();
      await validationService.createOrUpdate(
        testIncidentId,
        { type: ValidationType.DENIED },
        undefined,
        token
      );

      const validation = await validationService.getUserValidation(
        testIncidentId,
        undefined,
        token
      );

      expect(validation).toBeDefined();
      expect(validation?.anonymousToken).toBe(token);
    });
  });
});

