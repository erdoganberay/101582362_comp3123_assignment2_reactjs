# COMP 3123 Assignment 2: Employee Management (MERN)

A full stack app built with **MongoDB, Express, React and Node.js**. Users sign up, log in and manage **their own employees**: list, search, add, view, edit, delete and upload a profile picture.

- **Backend:** the secured API from Assignment 1 (JWT, bcrypt, validation, Helmet, rate limiting, logging, health check), updated with search, picture upload and CORS.
- **Frontend:** React app created with **Vite**, using `react-router-dom`, Axios and Bootstrap.
- **Deployment:** Docker Compose (MongoDB + backend + frontend).

Repository: `101582362_comp3123_assignment2_reactjs`

---

## Run with Docker Compose

Requires Docker with Docker Compose.

```bash
git clone https://github.com/erdoganberay/101582362_comp3123_assignment2_reactjs
cd 101582362_comp3123_assignment2_reactjs

cp backend/.env.example backend/.env
# Open backend/.env and set JWT_SECRET to a long random string (at least 32 characters):
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Health check | http://localhost:3000/health |

Stop with `docker compose down`. Delete all data with `docker compose down -v`.

### Run without Docker (development)

```bash
docker compose up -d mongo backend     # or a local MongoDB + "npm run dev" in backend/
cd frontend
cp .env.example .env                   # VITE_API_URL=http://localhost:3000
npm install
npm run dev                            # http://localhost:5173
```

---

## Project structure

```text
├── docker-compose.yml      MongoDB + backend + frontend
├── backend/                Express API (see backend/README.md for Assignment 1 details)
│   ├── routes/ controllers/ services/ models/ middleware/ validators/ config/ utils/
│   ├── uploads/            Stored profile pictures (git-ignored)
│   ├── logs/               Log files (git-ignored)
│   └── postman/            Postman collection, environment and test files
└── frontend/               React app (Vite)
    ├── Dockerfile          Builds the app, serves it with nginx
    └── src/
        ├── api/            Axios instance and API calls
        ├── context/        AuthContext (session)
        ├── components/     Navbar, ProtectedRoute, EmployeeForm, ...
        └── pages/          Login, Signup, EmployeeList, AddEmployee, EmployeeDetails, EditEmployee, NotFound
```

---

## Environment variables

**Backend (`backend/.env`)**

| Variable | Required | Example |
|---|---|---|
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/comp3123_assignment2` |
| `JWT_SECRET` | Yes | long random string, min. 32 characters |
| `JWT_EXPIRES_IN` | No | `1h` |
| `PORT` | No | `3000` |
| `FRONTEND_URL` | No | `http://localhost:5173` (the origin CORS allows) |

**Frontend (`frontend/.env`)**

| Variable | Example |
|---|---|
| `VITE_API_URL` | `http://localhost:3000` |

Frontend variables are visible in the browser, so no secrets are stored there. The MongoDB connection exists **only in the backend**.

---

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | No | Server and database status |
| POST | `/api/v1/user/signup` | No | Register |
| POST | `/api/v1/user/login` | No | Log in with username or email, returns a JWT |
| GET | `/api/v1/emp/employees` | JWT | List own employees |
| GET | `/api/v1/emp/employees/search?department=&position=` | JWT | Search own employees |
| POST | `/api/v1/emp/employees` | JWT | Create (JSON or multipart with picture) |
| GET | `/api/v1/emp/employees/{eid}` | JWT | Get one |
| PUT | `/api/v1/emp/employees/{eid}` | JWT | Update (JSON or multipart with picture) |
| DELETE | `/api/v1/emp/employees?eid={eid}` | JWT | Delete |
| GET | `/uploads/{filename}` | No | Profile picture file |

**Search:** `department` and/or `position` (at least one). Partial and case-insensitive (`dev` matches `Developer`). Always limited to the logged-in user's employees. Input is escaped, so regex characters are matched literally.

**Picture upload:** send `multipart/form-data` with the image in the field `profile_picture`. JPG, PNG or WEBP, max 5 MB. The file gets a random name and is saved in `backend/uploads/`; MongoDB stores only the filename. Replacing or deleting an employee deletes the old file.

---

## How it works

**Frontend ↔ backend:** the React app calls the REST API with one shared Axios instance (`src/api/client.js`) whose `baseURL` is `VITE_API_URL`. All data comes from the backend.

**JWT and session:** after login the backend returns a JWT. The frontend stores it in `localStorage` (so the session survives a refresh) and in `AuthContext`. An Axios request interceptor adds `Authorization: Bearer <jwt>` to every request.
*Trade-off:* `localStorage` is simple, but any XSS script could read the token. An `httpOnly` cookie would hide it from JavaScript but needs CSRF protection.

**Protected routes:** `ProtectedRoute` redirects to `/login` when there is no token; `PublicOnlyRoute` sends logged-in users from `/login` and `/signup` to `/employees`. This is only for the user experience; the real protection is the JWT check on the backend.

**Employee ownership:** every employee has a `user` field set from the JWT, never from the client. Every query filters by the logged-in user, and get, update and delete return `403` for another user's employee.

**CORS:** the frontend (`localhost:5173`) and backend (`localhost:3000`) are different origins, so the browser blocks API responses unless the backend allows them. The backend uses the `cors` package and allows only `FRONTEND_URL`, the methods `GET, POST, PUT, DELETE` and the headers `Content-Type, Authorization`. Helmet's `Cross-Origin-Resource-Policy` is set to `cross-origin` so the frontend can show pictures from `/uploads`.

**Errors in the UI:**

| Response | What the UI does |
|---|---|
| 400 | Shows each field error under its input |
| 401 on login | Shows "Invalid credentials" |
| 401 elsewhere | Clears the session and redirects to `/login` ("session expired") |
| 403 / 404 | Shows the message from the backend |
| 409 | Shows "username/email already exists" |
| 429 | Shows the rate-limit message from the backend |
| No response | Shows "Cannot reach the server" |

**Docker Compose:** three services. `mongo` stores data in a volume. `backend` connects to it with `mongodb://mongo:27017/comp3123_assignment2` (the service name is the hostname inside the Docker network). `frontend` is built with `VITE_API_URL=http://localhost:3000` and served by nginx; it uses `localhost`, not `backend`, because the React code runs in the user's browser, outside the Docker network.

---

## Testing

**Postman:** import `backend/postman/COMP3123_Assignment2.postman_collection.json` and `COMP3123_Local.postman_environment.json`.

1. Select the **COMP3123 Local** environment.
2. Set **Settings → General → Working directory** to the `backend/postman` folder (for the upload tests).
3. Create the large test file: `head -c 6000000 /dev/urandom > backend/postman/files/too-large.jpg`
4. Restart the backend (`docker compose restart backend`) to reset the rate limit.
5. Run folders **1–10** with the Collection Runner, then folder **11** (rate limit) on its own.

**Test accounts** (created by the Postman collection):

| Username | Email | Password |
|---|---|---|
| `user_a` | `usera@mail.com` | `Password1` |
| `user_b` | `userb@mail.com` | `Password1` |

---

## Screenshots

| | |
|---|---|
| Login | ![Login](screenshots/login.png) |
| Signup with validation errors | ![Signup](screenshots/signup-errors.png) |
| Employee list | ![List](screenshots/employee-list.png) |
| Search results | ![Search](screenshots/search.png) |
| Add employee with picture preview | ![Add](screenshots/add-employee.png) |
| Employee details | ![Details](screenshots/details.png) |
| Edit employee | ![Edit](screenshots/edit-employee.png) |
| Delete confirmation | ![Delete](screenshots/delete-confirm.png) |
| Rate limit message (429) | ![Rate limit](screenshots/rate-limit.png) |
| Postman test results | ![Postman](screenshots/postman.png) |
| Docker Compose running | ![Docker](screenshots/docker.png) |

---

## AI usage

Generative AI (Claude) was used for guidance and parts of the implementation, as permitted for this assignment. The AI Usage Declaration form was submitted on D2L.
