import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JournalService } from './journal.service';

describe('JournalService', () => {
  let service: JournalService;

  const prisma = {
    journalEntry: {
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findUnique: jest.fn(),
    },
    workType: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JournalService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(JournalService);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('returns paginated entries', async () => {
      const entries = [{ id: 1, date: new Date('2026-05-24') }];
      prisma.journalEntry.findMany.mockResolvedValue(entries);
      prisma.journalEntry.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual({
        data: entries,
        meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
      });
      expect(prisma.journalEntry.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 20 }),
      );
    });
  });

  describe('create', () => {
    it('throws when work type does not exist', async () => {
      prisma.workType.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          date: '2026-05-24',
          workTypeId: 99,
          volume: 10,
          executorName: 'Иванов Иван',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('creates entry when work type exists', async () => {
      prisma.workType.findUnique.mockResolvedValue({
        id: 1,
        name: 'Test',
        unit: 'м³',
      });
      prisma.journalEntry.create.mockResolvedValue({ id: 1 });

      const result = await service.create({
        date: '2026-05-24',
        workTypeId: 1,
        volume: 10.5,
        executorName: '  Иванов Иван  ',
      });

      expect(result).toEqual({ id: 1 });
      expect(prisma.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            executorName: 'Иванов Иван',
          }),
        }),
      );
    });
  });

  describe('update', () => {
    it('maps prisma P2025 to NotFoundException', async () => {
      const error = new Prisma.PrismaClientKnownRequestError('Not found', {
        code: 'P2025',
        clientVersion: '6.19.0',
      });
      prisma.journalEntry.update.mockRejectedValue(error);

      await expect(service.update(42, { volume: 5 })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('maps prisma P2025 to NotFoundException', async () => {
      const error = new Prisma.PrismaClientKnownRequestError('Not found', {
        code: 'P2025',
        clientVersion: '6.19.0',
      });
      prisma.journalEntry.delete.mockRejectedValue(error);

      await expect(service.remove(42)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('returns success on delete', async () => {
      prisma.journalEntry.delete.mockResolvedValue({ id: 1 });

      await expect(service.remove(1)).resolves.toEqual({ success: true });
    });
  });

  describe('parseDate', () => {
    it('throws BadRequestException for invalid date via create', async () => {
      prisma.workType.findUnique.mockResolvedValue({
        id: 1,
        name: 'Test',
        unit: 'м³',
      });

      await expect(
        service.create({
          date: 'invalid-date',
          workTypeId: 1,
          volume: 1,
          executorName: 'Test User',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});
