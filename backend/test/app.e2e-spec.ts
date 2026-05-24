import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaExceptionFilter } from '../src/common/filters/prisma-exception.filter';

type WorkType = { id: number; name: string; unit: string };

type JournalEntry = {
  id: number;
  workTypeId: number;
  executorName: string;
  workType: WorkType;
};

type JournalListResponse = {
  data: JournalEntry[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

async function createApp(): Promise<INestApplication<App>> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());
  app.enableShutdownHooks();
  await app.init();
  return app;
}

describe('Journal API (e2e)', () => {
  let app: INestApplication<App>;
  let workTypeId: number;
  let createdEntryId: number | undefined;

  beforeAll(async () => {
    app = await createApp();

    const response = await request(app.getHttpServer()).get('/api/work-types');
    const workTypes = response.body as WorkType[];
    workTypeId = workTypes[0]?.id;
    if (!workTypeId) {
      throw new Error(
        'Справочник видов работ пуст. Запустите seed: npx prisma db seed',
      );
    }
  });

  afterAll(async () => {
    if (createdEntryId !== undefined) {
      await request(app.getHttpServer()).delete(
        `/api/journal/${createdEntryId}`,
      );
    }
    await app.close();
  });

  it('GET /health — сервис и БД доступны', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('GET /api/work-types — возвращает справочник', () => {
    return request(app.getHttpServer())
      .get('/api/work-types')
      .expect(200)
      .expect((response) => {
        const workTypes = response.body as WorkType[];
        expect(Array.isArray(workTypes)).toBe(true);

        const first = workTypes[0];
        expect(first).toBeDefined();
        expect(typeof first?.id).toBe('number');
        expect(typeof first?.name).toBe('string');
        expect(typeof first?.unit).toBe('string');
      });
  });

  it('GET /api/journal — возвращает пагинированный список', () => {
    return request(app.getHttpServer())
      .get('/api/journal')
      .expect(200)
      .expect((response) => {
        const body = response.body as JournalListResponse;
        expect(Array.isArray(body.data)).toBe(true);
        expect(body.meta.page).toBe(1);
        expect(body.meta.limit).toBe(20);
        expect(typeof body.meta.total).toBe('number');
        expect(typeof body.meta.totalPages).toBe('number');
      });
  });

  it('POST /api/journal — отклоняет невалидное тело', () => {
    return request(app.getHttpServer())
      .post('/api/journal')
      .send({ date: 'invalid', workTypeId: 1 })
      .expect(400);
  });

  it('POST /api/journal — создаёт запись', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/journal')
      .send({
        date: '2026-05-24',
        workTypeId,
        volume: 12.5,
        executorName: 'E2E Test User',
      })
      .expect(201);

    const entry = response.body as JournalEntry;
    createdEntryId = entry.id;

    expect(typeof entry.id).toBe('number');
    expect(entry.workTypeId).toBe(workTypeId);
    expect(entry.executorName).toBe('E2E Test User');
    expect(entry.workType.id).toBe(workTypeId);
  });

  it('PATCH /api/journal/:id — обновляет запись', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/api/journal/${createdEntryId}`)
      .send({ volume: 15, executorName: 'E2E Updated User' })
      .expect(200);

    const entry = response.body as Pick<JournalEntry, 'id' | 'executorName'>;
    expect(entry.id).toBe(createdEntryId);
    expect(entry.executorName).toBe('E2E Updated User');
  });

  it('DELETE /api/journal/:id — удаляет запись', async () => {
    await request(app.getHttpServer())
      .delete(`/api/journal/${createdEntryId}`)
      .expect(200)
      .expect({ success: true });

    createdEntryId = undefined;
  });

  it('DELETE /api/journal/:id — возвращает 404 для несуществующей записи', () => {
    return request(app.getHttpServer())
      .delete('/api/journal/999999')
      .expect(404);
  });
});
