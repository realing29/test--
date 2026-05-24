# Журнал работ

Внутренний инструмент для учёта выполненных работ на строительном объекте. Прораб может просматривать, добавлять, редактировать и удалять записи журнала с фильтрацией и сортировкой по дате.

## Стек


| Слой      | Технология                           | Зачем                                                                         |
| --------- | ------------------------------------ | ----------------------------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Vite           | Требование ТЗ; быстрая разработка и сборка                                    |
| UI        | Tailwind CSS                         | Адаптивная вёрстка без лишних зависимостей                                    |
| Состояние | TanStack Query, React Hook Form, Zod | Кэш API-запросов и клиентская валидация форм                                  |
| Backend   | NestJS, TypeScript                   | Модульная архитектура, DTO-валидация, Swagger                                 |
| ORM       | Prisma 6                             | Миграции, типобезопасные запросы, seed справочника                            |
| БД        | PostgreSQL 16                        | Стандарт для реляционных данных; персистентное хранение записей и справочника |
| Инфра     | Docker Compose                       | Запуск всего проекта одной командой                                           |


## Быстрый старт (Docker)

```bash
docker compose -p journal up --build
```

После запуска:

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:3000/api/journal](http://localhost:3000/api/journal)
- **Swagger:** [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

Остановка:

```bash
docker compose -p journal down
```

## Локальный запуск без Docker

### 1. PostgreSQL

Поднимите PostgreSQL и создайте базу `journal`, либо используйте только контейнер с БД:

```bash
docker compose -p journal up db -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

Backend будет доступен на [http://localhost:3000](http://localhost:3000).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend будет доступен на [http://localhost:5173](http://localhost:5173). Запросы к `/api/*` проксируются на backend через Vite.

## API


| Метод  | Путь               | Описание                                             |
| ------ | ------------------ | ---------------------------------------------------- |
| GET    | `/api/work-types`  | Справочник видов работ                               |
| GET    | `/api/journal`     | Список записей (`dateFrom`, `dateTo`, `sort=date:asc |
| POST   | `/api/journal`     | Создание записи                                      |
| PATCH  | `/api/journal/:id` | Редактирование записи                                |
| DELETE | `/api/journal/:id` | Удаление записи                                      |


### Пример создания записи

```json
{
  "date": "2026-05-24",
  "workTypeId": 1,
  "volume": 24.5,
  "executorName": "Иванов Иван Иванович"
}
```

## Переменные окружения

### Backend (`backend/.env`)


| Переменная     | Описание                            | По умолчанию                                                        |
| -------------- | ----------------------------------- | ------------------------------------------------------------------- |
| `DATABASE_URL` | Строка подключения PostgreSQL       | `postgresql://journal:journal@localhost:5432/journal?schema=public` |
| `PORT`         | Порт API                            | `3000`                                                              |
| `CORS_ORIGIN`  | Разрешённые origins (через запятую) | `http://localhost:5173`                                             |


### Frontend


| Переменная       | Описание                                                      |
| ---------------- | ------------------------------------------------------------- |
| `VITE_API_URL`   | Базовый URL API (пусто — относительные пути через Vite proxy) |
| `VITE_API_PROXY` | Target для Vite proxy (в Docker: `http://backend:3000`)       |


## Структура проекта

```
├── docker-compose.yml
├── backend/          # NestJS + Prisma
│   ├── prisma/       # schema, migrations, seed
│   └── src/
│       ├── journal/
│       ├── work-types/
│       └── prisma/
└── frontend/         # React + Vite
    └── src/
        ├── api/
        ├── components/
        ├── hooks/
        └── pages/
```

## Функциональность

- Список записей: дата, вид работ, объём с единицей измерения, ФИО исполнителя
- Фильтрация по диапазону дат и сортировка (новые / старые)
- Добавление записи с валидацией обязательных полей
- Редактирование и удаление записей (с подтверждением)
- Справочник видов работ — выбор из предзаполненного списка (8 типовых работ)

