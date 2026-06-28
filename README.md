# TaskFlow — Web-Based Task Management System

A full-stack MERN application with priority and deadline tracking.

**Stack:** MongoDB · Express.js · React · Node.js · Docker

---

## Quick Start (Docker)

### Prerequisites
- Docker Desktop installed and running
- Ports 3000 and 5000 available

### Run the app

```bash
# Clone or extract this project, then:
cd taskflow
docker-compose up --build
```

The app will be available at: **http://localhost:3000**

First build takes ~3–5 minutes (npm installs + React build).

### Stop the app

```bash
docker-compose down
```

To also remove stored data:

```bash
docker-compose down -v
```

---

## Features

- **User Authentication** — Register, login, JWT-based sessions
- **Task Management** — Create, edit, delete tasks
- **Priorities** — High / Medium / Low with color coding
- **Status Tracking** — To Do / In Progress / Completed
- **Deadlines** — Set deadlines, overdue alerts, "due soon" warnings
- **Tags** — Comma-separated tags per task
- **Filters** — Filter by status, priority, or keyword search
- **Dashboard** — Overview stats, progress bar, recent tasks
- **Responsive** — Works on mobile and desktop

---

## Project Structure

```
taskflow/
├── backend/
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express route handlers
│   ├── middleware/     # JWT auth middleware
│   ├── server.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/ # Layout, sidebar
│   │   ├── pages/      # Dashboard, Tasks, Auth
│   │   └── context/    # Auth context
│   ├── public/
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/tasks | List tasks (with filters) |
| GET | /api/tasks/stats | Dashboard statistics |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

---

## Development (without Docker)

```bash
# Terminal 1 - Start MongoDB locally
mongod

# Terminal 2 - Backend
cd backend
npm install
npm run dev   # runs on :5000

# Terminal 3 - Frontend
cd frontend
npm install
REACT_APP_API_URL=http://localhost:5000/api npm start  # runs on :3000
```

---

## Cypress Testing

### Prerequisites
Make sure the app is running (`docker-compose up`) before running tests.

### Install Cypress (root level)

```bash
cd taskflow
npm install
```

### Run all tests (headless)

```bash
npm run cy:run
```

### Open Cypress interactive UI

```bash
npm run cy:open
```

### Run individual test suites

```bash
npm run cy:run:auth        # Authentication tests
npm run cy:run:tasks       # Task CRUD tests
npm run cy:run:filters     # Filter & search tests
npm run cy:run:dashboard   # Dashboard tests
npm run cy:run:validation  # Form validation tests
npm run cy:run:navigation  # Navigation & routing tests
```

### Test coverage

| File | Suite | Tests |
|------|-------|-------|
| `01_auth.cy.js` | Authentication | Register, Login, Logout, Session |
| `02_tasks.cy.js` | Task Management | Create, Read, Update, Delete, Complete |
| `03_filters.cy.js` | Filters & Search | Search, Status filter, Priority filter, Combined |
| `04_dashboard.cy.js` | Dashboard | Stats, Progress bar, Recent tasks, Navigation |
| `05_form_validation.cy.js` | Form Validation | Required fields, Input types, Boundary values, Tags |
| `06_navigation.cy.js` | Navigation | Protected routes, Redirects, Page titles, Sidebar |

### Custom Commands

| Command | Description |
|---------|-------------|
| `cy.login(email, password)` | Login via UI |
| `cy.loginViaApi(email, password)` | Login via API (fast, skips UI) |
| `cy.register(name, email, password)` | Register via UI |
| `cy.createTask(task)` | Create a task via UI modal |
| `cy.logout()` | Click the sidebar logout button |

---

*Submitted for Software Quality Engineering — HITEC University Taxila Cantt*
