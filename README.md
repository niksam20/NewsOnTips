# NewsOnTips

A news website with user accounts and headlines in seven categories, built as
small services. Articles a user opens are saved, so that a recommender can later
personalise their news.

| Folder | Job | Port | Data |
| --- | --- | --- | --- |
| `frontend/` | React website; sends API calls to the right service | 5173 (8080 in Docker) | None |
| `services/auth/` | Sign up and log in | 3001 | Users |
| `services/news/` | Fetch and cache headlines | 3002 | None |
| `services/activity/` | Save opened articles | 3003 | Clicks |

`auth` issues a login token. The other services check it with the shared
`JWT_SECRET`, so they never need to call `auth` or read its database.

## Setup

In each folder under `services/`, copy `.env.example` to `.env` and fill in the
values. `JWT_SECRET` must be the same in all three. You need a MongoDB connection
string and a key from [newsapi.org](https://newsapi.org).

## Run with Docker

```
docker compose up --build
```

Open http://localhost:8080. This uses a local MongoDB container.

## Run without Docker

Needs Node.js 22.12 or newer.

```
npm run setup
npm run dev
```

Open http://localhost:5173. This uses the databases set in the `.env` files.

## Checks

```
npm test
cd frontend && npm run lint && npm run build
```

## API

| Request | Service | Login needed |
| --- | --- | --- |
| `POST /api/auth/register` | auth | No |
| `POST /api/auth/login` | auth | No |
| `GET /api/news/:category?page=1` | news | Yes |
| `POST /api/clicks` | activity | Yes |

Every service also has `GET /health` (it is running) and `GET /ready` (it can do
its work).
