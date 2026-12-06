# COMP 3123 Assignment 2: Full Stack Employee Management (MERN)

A full stack application built with **MongoDB, Express, React and Node.js**. Users sign up, log in and receive a **JWT**. With that token they manage **their own employees**: create, view, edit, delete, search and upload a profile picture. A user can never see or change another user's employees.

The backend is the secured API from Assignment 1 (JWT, bcrypt, per-user ownership, validation, Helmet, rate limiting, logging, health check), extended to support the frontend.

> Repository: `101582362_comp3123_assignment2_reactjs`

---

## Project status

| Part | Status |
|---|---|
| Backend from Assignment 1 moved into `backend/`, database `comp3123_assignment2` | Done |
| Docker Compose: MongoDB + backend | Done |
| CORS configuration | To do |
| Profile picture upload (Multer) | To do |
| Employee search API | To do |
| React frontend (Axios, router, auth, employee pages) | To do |
| Docker Compose: frontend service | To do |

This table is updated as each part is finished.

---

## Technologies

| Area | Technology |
|---|---|
| Backend | Node.js, Express 5, MongoDB 7, Mongoose |
| Authentication | JSON Web Tokens, `bcrypt` (cost factor 12) |
| Backend security | `helmet`, `express-rate-limit`, `express-validator` |
| Logging | `winston`, `morgan` |
| Frontend | React, `react-router-dom`, Axios (planned) |
| Deployment | Docker Compose |
| Testing | Postman |

---

## Project structure

```text
101582362_comp3123_assignment2_reactjs/
├── docker-compose.yml        MongoDB + backend (frontend is added later)
├── README.md                 This file
├── .gitignore
├── backend/
│   ├── Dockerfile
│   ├── .env.example          Environment variable template
│   ├── server.js             Entry point: connects to MongoDB, starts the server
│   ├── app.js                Express app: middleware, routes, error handling
│   ├── config/               Environment loading and MongoDB connection
│   ├── models/               User and Employee schemas
│   ├── routes/               URL -> middleware -> controller
│   ├── controllers/          HTTP layer
│   ├── services/             Business logic: hashing, JWT, ownership checks
│   ├── middleware/           JWT auth, validation, rate limiting, error handling
│   ├── validators/           express-validator rules
│   ├── utils/                Logger and AppError
│   ├── logs/                 Generated log files (git-ignored)
│   └── postman/              Postman collection and environment
└── frontend/                 React app (added later)
```

`backend/README.md` is the full Assignment 1 documentation (authentication, ownership rules, security measures, error format, logging, health check). It still applies to the backend.

---

## Installation

### Option A: Docker Compose (recommended)

Requires Docker with Docker Compose.

```bash
# 1. Clone the repository
git clone https://github.com/erdoganberay/101582362_comp3123_assignment2_reactjs
cd 101582362_comp3123_assignment2_reactjs

# 2. Create the backend environment file
cp backend/.env.example backend/.env
# open backend/.env and set JWT_SECRET to a long random string, for example:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 3. Start MongoDB and the backend
docker compose up --build
```

The API runs at `http://localhost:3000`. Check it with:

```bash
curl http://localhost:3000/health
```

| Task | Command |
|---|---|
| Start in the background | `docker compose up -d` |
| Follow backend logs | `docker compose logs -f backend` |
| Stop | `docker compose down` |
| Stop and delete all data | `docker compose down -v` |

`docker-compose.yml` is for **local development only**. It mounts the backend source code (nodemon restarts on save) and runs MongoDB without authentication, bound to `127.0.0.1` so other machines cannot reach it. Inside the Compose network the backend reaches the database by its service name, so `MONGODB_URI` is set to `mongodb://mongo:27017/comp3123_assignment2` there.

### Option B: Without Docker

Requires Node.js 20+ and MongoDB on `localhost:27017` (a local installation, or only the database container with `docker compose up -d mongo`).

```bash
git clone https://github.com/erdoganberay/101582362_comp3123_assignment2_reactjs
cd 101582362_comp3123_assignment2_reactjs/backend
npm install
cp .env.example .env          # set JWT_SECRET (and MONGODB_URI if needed)
npm run dev                   # or: npm start
```

---

## Configuration (backend)

All configuration comes from environment variables in `backend/.env`. That file is git-ignored; `backend/.env.example` lists the variables with safe placeholder values.

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | HTTP port |
| `NODE_ENV` | No | `development` | `production` hides internal error details and switches the console log to JSON |
| `MONGODB_URI` | **Yes** | none | MongoDB connection string. Database name: `comp3123_assignment2` |
| `JWT_SECRET` | **Yes** | none | Secret used to sign JWTs, at least 32 characters |
| `JWT_EXPIRES_IN` | No | `1h` | Token lifetime (for example `1h`, `30m`) |

The backend stops at startup with a clear message if a required variable is missing or `JWT_SECRET` is too short.

The MongoDB connection exists **only in the backend**. The frontend talks to the API over HTTP and never to the database.

---

## API endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Auth | Success | Description |
|---|---|---|---|---|
| GET | `/health` | No | 200 | Server and database status |
| POST | `/api/v1/user/signup` | No | 201 | Register a new user |
| POST | `/api/v1/user/login` | No | 200 | Log in with username or email, returns a JWT |
| GET | `/api/v1/emp/employees` | JWT | 200 | List the authenticated user's employees |
| POST | `/api/v1/emp/employees` | JWT | 201 | Create an employee owned by the authenticated user |
| GET | `/api/v1/emp/employees/{eid}` | JWT | 200 | Get one of the user's employees |
| PUT | `/api/v1/emp/employees/{eid}` | JWT | 200 | Update one of the user's employees |
| DELETE | `/api/v1/emp/employees?eid={eid}` | JWT | 204 | Delete one of the user's employees |

Endpoints for **search** and **profile picture upload** will be added to this table as they are built.

Protected routes expect the header `Authorization: Bearer <jwt>`. Every error uses the same JSON shape (`status`, `message`, optional `errors`). See `backend/README.md` for request and response examples, status codes, validation rules and the security design.

---

## Testing

The backend is tested with Postman. Import both files from `backend/postman/`:

- `COMP3123_Assignment1.postman_collection.json`
- `COMP3123_Local.postman_environment.json`

Select the **COMP3123 Local** environment and run the folders with the Collection Runner. Restart the backend first (`docker compose restart backend`) to reset the rate-limit counters.

---

