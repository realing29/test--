# Backend — Журнал работ

REST API для учёта выполненных работ на строительном объекте. Обеспечивает CRUD записей журнала, справочник видов работ и хранение данных в PostgreSQL.

## Стек

- **NestJS + TypeScript** — серверный фреймворк
- **Prisma 6** — ORM, миграции, seed
- **PostgreSQL 16** — база данных
- **class-validator** — валидация DTO
- **Swagger** — документация API

## Запуск

```bash
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

API будет доступен на http://localhost:3000.  
Swagger: http://localhost:3000/api/docs

Из корня монорепозитория:

```bash
npm run backend:setup   # install + .env + migrate + seed
npm run backend:dev
```

## Скрипты

| Команда | Описание |
|---------|----------|
| `npm run start:dev` | Запуск в режиме разработки (watch) |
| `npm run start:prod` | Production-запуск (`node dist/main`) |
| `npm run build` | Сборка TypeScript |
| `npm run db:migrate` | Применение миграций |
| `npm run db:seed` | Заполнение справочника видов работ |
| `npm run db:generate` | Генерация Prisma Client |
| `npm run test` | Unit-тесты |
| `npm run test:e2e` | E2E-тесты |

## Переменные окружения

| Переменная | Описание | По умолчанию |
|-----------|----------|--------------|
| `DATABASE_URL` | Строка подключения PostgreSQL | `postgresql://journal:journal@localhost:5432/journal?schema=public` |
| `PORT` | Порт API | `3000` |
| `CORS_ORIGIN` | Разрешённые origins (через запятую) | `http://localhost:5173` |

## API

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/work-types` | Справочник видов работ |
| GET | `/api/journal` | Список записей (`dateFrom`, `dateTo`, `sort`) |
| POST | `/api/journal` | Создание записи |
| PATCH | `/api/journal/:id` | Редактирование записи |
| DELETE | `/api/journal/:id` | Удаление записи |

## Структура

```
src/
├── journal/       # CRUD записей журнала
├── work-types/    # Справочник видов работ
└── prisma/        # PrismaService (глобальный модуль)

prisma/
├── schema.prisma  # Модели WorkType, JournalEntry
├── migrations/    # SQL-миграции
└── seed.ts        # 8 типовых видов работ
```

## Модели данных

**WorkType** — справочник: `id`, `name`, `unit`  
**JournalEntry** — запись журнала: `id`, `date`, `workTypeId`, `volume`, `executorName`, `createdAt`

Подробнее о запуске всего проекта — в [корневом README](../README.md).
