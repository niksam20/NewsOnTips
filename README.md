# NewsOnTips

NewsOnTips brings the day's top US headlines from many publishers into one
place. Readers create an account, browse seven sections, and open the stories
that interest them.

It runs as small, independent services, so each part can be updated, scaled and
monitored on its own. If one service fails, the others keep working.

NewsOnTips also saves which articles each reader opens. Personalised
recommendations based on that history are the next major feature.

## How it works

```mermaid
flowchart LR
    Browser --> Frontend["frontend<br>React + nginx"]
    Frontend -->|/api/auth| Auth["auth<br>:3001"]
    Frontend -->|/api/news| News["news<br>:3002"]
    Frontend -->|/api/clicks| Activity["activity<br>:3003"]
    Auth --> Users[("Users<br>MongoDB")]
    Activity --> Clicks[("Clicks<br>MongoDB")]
    News --> NewsAPI["NewsAPI.org"]
```

| Service | Job |
| --- | --- |
| `frontend` | Shows the website and sends each API call to the right service |
| `auth` | Creates accounts, checks passwords and issues login tokens |
| `news` | Fetches headlines and keeps them for 15 minutes to save API calls |
| `activity` | Saves which articles each person opens |

`news` and `activity` check login tokens themselves, using a secret they share
with `auth`. If `auth` goes down, people who are already logged in can keep
reading.

**Built with:** React, Vite, Bootstrap, Node.js, Express, MongoDB, nginx and Docker.

## Project structure

```
NewsOnTips/
├── frontend/
│   ├── src/
│   │   ├── api/            calls to the backend
│   │   ├── components/     header, forms, story cards
│   │   ├── constants/      list of news sections
│   │   ├── context/        login state
│   │   ├── pages/          login, register, news
│   │   └── utils/          formatting and form checks
│   └── nginx.conf          serves the site and routes API calls
├── backend/
│   ├── auth/
│   ├── news/
│   └── activity/           each has its own src, tests and Dockerfile
├── docker-compose.yml
└── package.json            commands to run everything
```

## Getting started

You need:

- [Node.js](https://nodejs.org) 22.12 or newer
- A MongoDB connection string, for example from a free [Atlas](https://www.mongodb.com/atlas) cluster
- A free API key from [newsapi.org](https://newsapi.org/register)

### 1. Create the settings files

```bash
cp backend/auth/.env.example backend/auth/.env
cp backend/news/.env.example backend/news/.env
cp backend/activity/.env.example backend/activity/.env
```

Fill in the values:

| Setting | Used by | Value |
| --- | --- | --- |
| `JWT_SECRET` | All three | A long random string. **It must be the same in all three files.** |
| `MONGO_URI` | auth, activity | Your MongoDB connection string |
| `MONGO_DB` | auth, activity | Database name. The example value works. |
| `NEWS_API_KEY` | news | Your NewsAPI key |
| `PORT` | All three | Keep the example value |

To create a `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Git ignores the `.env` files. Never commit them.

### 2. Run it

```bash
npm run setup    # install packages, first time only
npm run dev      # start the website and all services
```

Open http://localhost:5173.

### Or run it with Docker

Create the settings files as above, then:

```bash
docker compose up --build
```

Open http://localhost:8080. This starts its own MongoDB container and uses it
instead of the database in your `.env` files.

## Tests

```bash
npm test                            # all backend services
npm --prefix frontend run lint
npm --prefix frontend run build
```

The first test run downloads a temporary MongoDB, so it takes longer.

To check a running Docker setup from the outside:

```bash
scripts/smoke-test.sh
```

GitHub Actions runs all of these checks on every pull request.

## Docker images

After every merge to `main`, GitHub Actions publishes the tested images to GitHub
Container Registry:

- `ghcr.io/niksam20/newsontips-frontend`
- `ghcr.io/niksam20/newsontips-auth`
- `ghcr.io/niksam20/newsontips-news`
- `ghcr.io/niksam20/newsontips-activity`

Each image is tagged `latest` and with the full commit ID, so a deployment can use
an exact version and go back to an earlier one.

## API

| Request | Service | Body | Login needed |
| --- | --- | --- | --- |
| `POST /api/auth/register` | auth | `name`, `email`, `password` | No |
| `POST /api/auth/login` | auth | `email`, `password` | No |
| `GET /api/news/:category?page=1` | news | | Yes |
| `POST /api/clicks` | activity | `title`, `description`, `category`, `url` | Yes |

Register and login return a token. Send it with the other requests as
`Authorization: Bearer <token>`.

Categories: `general`, `business`, `entertainment`, `health`, `science`,
`sports`, `technology`.

Each backend service also has two checks for Docker and Kubernetes, on its own
port:

- `GET /health`: the service is running
- `GET /ready`: it can handle requests, including reaching its database if it has one

## Troubleshooting

| Problem | Likely cause |
| --- | --- |
| `Missing environment variables` | A `.env` file is missing or has an empty value |
| `Could not start` with a MongoDB error | Wrong `MONGO_URI`, or your IP address is not allowed under Network Access in Atlas |
| You are logged out right after logging in | `JWT_SECRET` is not the same in all three `.env` files |
| `Daily news limit reached` | NewsAPI's free plan limit is used up. Try again later. |
