# Student Management REST API (Week 3)

A RESTful backend API for student registration and management built with **Node.js**, **Express.js**, and **MySQL** (`mysql2/promise`), plus an interactive built-in API Console at `/`.

## Screenshots

### Interactive API Console & MySQL Records (`POST /api/students` & `GET /api/students`)
![API Console](screenshots/api-console-post.png)

### Live Students JSON Response (`GET /api/students`)
![GET Students JSON](screenshots/api-students-json.png)

### MySQL Health Check (`GET /api/health`)
![Health Check JSON](screenshots/api-health-json.png)

## Project Structure

- `src/server.js` — Application entry point; initializes MySQL schema and starts Express server
- `src/app.js` — Express middleware, static API console (`/`), health check (`/api/health`), and error handling
- `src/config/db.js` — MySQL connection pool and automatic database/table bootstrap
- `src/routes/studentRoutes.js` — CRUD routes for `/api/students`
- `src/controllers/studentController.js` — Request handlers for register, retrieve, update, and delete
- `src/utils/validation.js` — Input validation for student payloads
- `public/index.html` — Built-in REST API Test Console
- `schema.sql` — Standalone MySQL DDL script (`student_management_db.students`)
- `postman/Student_Management_API.postman_collection.json` — Ready-to-import Postman collection
- `screenshots/` — Screenshots of the live API Console, MySQL records, and JSON endpoints

## Setup

1. Ensure MySQL is running on `127.0.0.1:3306` (configured in `.env`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   Open `http://127.0.0.1:5000/` for the interactive API console, or test endpoints directly via Postman.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Verify server & MySQL database connectivity |
| `POST` | `/api/students` | Register a new student |
| `GET` | `/api/students` | Retrieve all students (supports `?search=` and `?course=`) |
| `GET` | `/api/students/:id` | Retrieve a single student by ID |
| `PUT` | `/api/students/:id` | Update student details |
| `DELETE` | `/api/students/:id` | Delete a student record |

## Testing with Postman

Import `postman/Student_Management_API.postman_collection.json` into Postman, verify `baseUrl` is `http://127.0.0.1:5000`, and run the requests in order (`Health Check` → `Register` → `Retrieve` → `Update` → `Delete`).
