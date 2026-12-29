# NewsOnTips

A news website with user accounts and headlines in seven categories. Articles a
user opens are saved, so that a recommender can later personalise their news.

| Folder | What it is |
| --- | --- |
| `frontend/` | React app, served by nginx in production |
| `backend/` | Express API: accounts, news and click history |

## Setup

Copy `backend/.env.example` to `backend/.env` and fill in the values. You need a
MongoDB connection string and a key from [newsapi.org](https://newsapi.org).

## Run with Docker

```
docker compose up --build
```

Open http://localhost:8080. This uses a local MongoDB container.

## Run without Docker

Needs Node.js 22.12 or newer. In two terminals:

```
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

Open http://localhost:5173. This uses the database in `backend/.env`.

## Checks

```
cd backend && npm test
cd frontend && npm run lint && npm run build
```

## API

| Request | Purpose | Login needed |
| --- | --- | --- |
| `POST /api/auth/register` | Create an account | No |
| `POST /api/auth/login` | Log in | No |
| `GET /api/news/:category?page=1` | Headlines | Yes |
| `POST /api/clicks` | Save an opened article | Yes |
| `GET /health` | The process is running | No |
| `GET /ready` | The database is connected | No |
