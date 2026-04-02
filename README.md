# GISIT

Полный проект состоит из двух частей:

- `backend` - Fastify + Firebase Admin
- `phenology-frontend` - Next.js frontend

В репозиторий не должны попадать секреты, `.env` и Firebase service account JSON.

## Что нужно после скачивания проекта

1. Положить backend env в `backend/.env`
2. Положить Firebase service account в `backend/src/firebase-service-account.json`
3. Положить frontend env в `phenology-frontend/.env.local`
4. Установить зависимости отдельно для backend и frontend

## Backend

```bash
cd backend
npm install
npm run build
npm start
```

Backend поднимется на `http://localhost:3001`.

## Frontend

```bash
cd phenology-frontend
npm install
npm run build
npm start
```

Frontend поднимется на `http://localhost:3000`.

## Быстрый режим для разработки

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd phenology-frontend
npm install
npm run dev
```

Для стабильного просмотра проекта без лишних watcher-процессов предпочтительнее `build + start`.

## Где должны лежать секреты

- Backend env: `backend/.env`
- Backend Firebase service account: `backend/src/firebase-service-account.json`
- Frontend env: `phenology-frontend/.env.local`

## Что не нужно коммитить

- `node_modules`
- `.next`
- `dist`
- `.env` и любые локальные env-файлы
- `firebase-service-account.json`
- локальные архивы, backup-файлы и прочий мусор