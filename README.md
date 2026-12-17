# TaskFlow — MERN Task & Priority Tracker

**TaskFlow** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built to solve everyday task and sprint prioritization for students and small engineering teams. It provides a clean dashboard to create, edit, filter, search, and track tasks across a `To Do → In Progress → Done` workflow with real-time completion metrics.

---

## Features and Functionality

- **Task CRUD & Inline Editing:** Create, update, change status (`todo`, `in-progress`, `done`), set priority (`low`, `medium`, `high`), attach optional due dates, and delete tasks.
- **Live Summary Dashboard:** Displays Total, To Do, In Progress, and Completed task counts computed directly from MongoDB.
- **Search & Multi-Filter Toolbar:** Filter tasks by status, priority, and keyword search across title and description.
- **Input Validation & Error Handling:** Client-side form validation plus Express middleware validation (`400 Bad Request` with detailed messages, `404 Not Found`, and invalid `ObjectId` checks).
- **Zero-Setup Support:** Works with local MongoDB, Docker (`mongo:7`), MongoDB Atlas, or built-in `USE_IN_MEMORY_DB=true` mode, seeding 4 starter tasks on first launch.

---

## Technologies Used

- **Frontend:** React 19, Vite, Lucide Icons, CSS3
- **Backend:** Node.js, Express.js, Mongoose, CORS, Dotenv
- **Database:** MongoDB (local, Docker, Atlas, or `mongodb-memory-server` for quick evaluation/testing)
- **Testing:** Node.js Test Runner (`node --test`), Supertest, `mongodb-memory-server`

---

## Application Architecture

```text
┌─────────────────────────────┐
│   React Frontend (Vite)     │  http://localhost:5173
│   App → StatsBar, TaskForm, │
│         TaskList            │
└──────────────┬──────────────┘
               │  REST JSON (/api/* via Vite proxy)
               ▼
┌─────────────────────────────┐
│  Express.js REST API        │  http://localhost:5000
│  Routes → Validate →        │
│  Controllers → ErrorHandler │
└──────────────┬──────────────┘
               │  Mongoose ODM
               ▼
┌─────────────────────────────┐
│  MongoDB (Task Collection)  │
└─────────────────────────────┘
```

### Project Structure

```text
├── client/
│   └── src/
│       ├── api/client.js            # Fetch client for Express API
│       ├── components/
│       │   ├── StatsBar.jsx         # Summary KPI cards
│       │   ├── TaskForm.jsx         # Create / edit form with validation
│       │   └── TaskList.jsx         # Search, filters, and task cards
│       ├── App.jsx                  # Main state & layout
│       └── index.css                # Responsive styling
├── server/
│   ├── src/
│   │   ├── config/db.js             # MongoDB / in-memory DB connector
│   │   ├── controllers/
│   │   │   └── taskController.js    # CRUD + stats aggregation
│   │   ├── middleware/
│   │   │   ├── errorHandler.js      # Centralized error handling
│   │   │   └── validate.js          # Request & ObjectId validation
│   │   ├── models/Task.js           # Mongoose Task schema
│   │   ├── routes/taskRoutes.js     # /api/tasks endpoints
│   │   ├── services/seedService.js  # Starter sample tasks
│   │   ├── app.js                   # Express app factory
│   │   └── server.js                # Entry point
│   └── tests/api.test.js            # Supertest API integration suite
├── docker-compose.yml               # Optional MongoDB container
└── package.json                     # Root scripts
```

---

## Setup and Installation Instructions

### Prerequisites
- **Node.js** v18+
- **npm** v9+
- **MongoDB** (local MongoDB, Docker, MongoDB Atlas, *or* `USE_IN_MEMORY_DB=true`)

### 1. Install Dependencies
```bash
git clone <your-public-repo-url>
cd MERNSTACKAPP
npm run install:all
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env`:
```bash
cp server/.env.example server/.env
```
Choose how to run MongoDB:
- **Local / Docker MongoDB:** Run `docker compose up -d` and keep `USE_IN_MEMORY_DB=false` in `server/.env`.
- **Zero-setup In-Memory MongoDB:** Set `USE_IN_MEMORY_DB=true` in `server/.env`.

---

## Instructions to Run the Application

### Start Frontend & Backend Together
```bash
npm run dev
```
- **React App:** http://localhost:5173
- **Express API Health:** http://localhost:5000/api/health

### Run Automated Backend API Tests
```bash
npm test
```

---

## Screenshots / Demonstration

### 1. TaskFlow React UI (`http://localhost:5173`)
![TaskFlow UI](./screenshots/taskflow-ui.png)

### 2. Running Backend + Frontend Dev Servers (`npm run dev`)
![Dev Server Running](./screenshots/dev-server-running.png)

### 3. Automated API Integration Tests Passing (`npm test`)
![API Tests and VS Code](./screenshots/api-tests-and-vscode.jpg)

### 4. CodeZero (`frigga.code0`) Code Review in VS Code
![CodeZero Review](./screenshots/codezero-review.jpg)

---

## Known Limitations

- Single-workspace task board without user authentication/multi-user accounts.
- When running with `USE_IN_MEMORY_DB=true`, data resets on server restart (use Docker MongoDB or MongoDB Atlas for persistent storage).

---

## AI Development Experience (Code0 VS Code Extension)

Used the **Code0 (`frigga.code0`)** VS Code extension during development to review validation edge cases, query safety, frontend forms, and test coverage, independently verifying each finding before accepting changes.

### Specific Tasks Using Code0

1. **Task 1 — Input Validation & Date Edge-Case Review (`server/src/middleware/validate.js`)**
   - **How Code0 helped:** Reviewed `validateTaskPayload` and flagged that `new Date(dueDate)` allowed non-string values (`0`, `false`) and normalized invalid calendar dates like `2026-02-30` instead of rejecting them.
   - **What I independently verified:** Inspected `validate.js` and `TaskForm.jsx` (`<input type="date">` sends `YYYY-MM-DD`), tightened `dueDate` validation to enforce strict `YYYY-MM-DD` calendar dates, and added `400` boundary tests in `server/tests/api.test.js` (`npm test`).
   - **Final outcome:** Invalid calendar dates (`2026-02-30`) and non-string values (`false`) now cleanly return `400 Bad Request`, with all tests passing.

2. **Task 2 — Search Regex Safety & Stats Aggregation Review (`server/src/controllers/taskController.js`)**
   - **How Code0 helped:** Reviewed `listTasks` and verified how search terms are trimmed and regex metacharacters are escaped before building a case-insensitive query, and how `stats` are computed independently of active filters.
   - **What I independently verified:** Inspected `taskController.js` lines 16–30 and verified search filtering + unfiltered summary stats via `npm test` and the live React UI.
   - **Final outcome:** Confirmed literal special-character search is safe and summary KPI cards always reflect overall task counts.

3. **Task 3 — React Form Accessibility & Validation Review (`client/src/components/TaskForm.jsx`)**
   - **How Code0 helped:** Reviewed `TaskForm.jsx` and confirmed `htmlFor`/`id` bindings, edit-mode population, and form resets, while identifying an accessibility gap where the inline validation banner lacked screen-reader announcement.
   - **What I independently verified:** Added `role="alert"`, `id="task-title-error"`, `aria-invalid`, and `aria-describedby` to `TaskForm.jsx`, verified the production build with `npm run build`, and tested form creation/deletion in the live React UI.
   - **Final outcome:** Screen readers now receive live validation alerts linked directly to the title field, with zero build regressions.
