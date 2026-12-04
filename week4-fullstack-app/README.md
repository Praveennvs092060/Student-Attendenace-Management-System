# ScholarSync — Full Stack Student & Attendance Management System (Week 4)

A complete full-stack Student & Attendance Management System built with **React.js**, **Node.js**, **Express.js**, and **MySQL** — unifying student registration/management (Weeks 1–2), REST API + MySQL persistence (Week 3), and full-stack integration with daily attendance tracking & reporting (Week 4).

- **GitHub Repository:** https://github.com/Praveennvs092060/-Full-Stack-Student-Management-System
- **Live Website (GitHub Pages Static Preview):** https://praveennvs092060.github.io/-Full-Stack-Student-Management-System/ *(enable Pages in repo Settings → Pages → `main` / `/docs` or `GitHub Actions`)*
- **Local Full-Stack Server (React + Express + MySQL):** `http://localhost:5000`

---

## Screenshots

### 1. Students Directory & Live MySQL Analytics
![ScholarSync Students Directory](screenshots/dashboard.png)

### 2. Daily Attendance Register (MySQL Bulk Upsert)
![ScholarSync Attendance Register](screenshots/attendance-register.png)

### 3. Attendance Reports & Rate Analytics
![ScholarSync Attendance Reports](screenshots/attendance-reports.png)

---

## Key Features

- **Student CRUD & Validation**: Create, view, edit, and delete student records with client-side & server-side validation and unique `roll_number` / `email` checks.
- **Instant Search & Multi-Criteria Filtering**: Debounced search across roll number, name, email, and department, plus filters for Department, Academic Status, Year of Study, sortable columns, and pagination.
- **Daily Attendance Register**: Mark `Present`, `Late`, or `Absent` with remarks, quick bulk actions (`All Present`, `All Absent`), and transactional MySQL upserts (`INSERT ... ON DUPLICATE KEY UPDATE`).
- **Attendance Reports & CSV Export**: Per-student attendance rate progress bars, date-range / department / status filters, historical attendance log, and one-click CSV downloads for both Students and Attendance.
- **Dual-Mode Hosting Ready**:
  - **Full-Stack Mode (Local / Render / Railway)**: Connects React frontend directly to the Express.js + `mysql2/promise` REST API (`scholarsync_sms_db`).
  - **GitHub Pages Preview Mode**: Automatically falls back to a seeded `localStorage` store when hosted on static GitHub Pages (`docs/`).

---

## Project Structure

```text
Full Stack Student Management System/
├── client/                     # React.js + Vite frontend
├── server/                     # Node.js + Express.js + MySQL REST API
│   └── tests/                  # Automated API tests (node:test)
├── database/
│   ├── schema.sql              # MySQL schema (students + attendance tables)
│   └── seed.sql                # Sample student seed data
├── docs/                       # Production frontend build for GitHub Pages (/docs)
├── screenshots/                # Live UI screenshots
├── .github/workflows/          # GitHub Pages deployment workflow
├── render.yaml                 # Render full-stack deployment blueprint
├── LINKS.md                    # Submission & deployment links
└── package.json                # Root convenience scripts
```

---

## Quick Start (Local Full Stack with MySQL)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure & Initialize MySQL
1. Ensure MySQL 8+ is running (`127.0.0.1:3306`).
2. Configure `server/.env` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=scholarsync_sms_db`).
3. Create tables and seed sample students & attendance records:
```bash
npm run db:init
```

### 3. Run the App
- **Development (Vite + Express hot reload):**
```bash
npm run dev
```
  - Frontend: `http://localhost:5173`
  - Backend API: `http://localhost:5000/api`
- **Production Build + Single Server:**
```bash
npm run build
npm start
```
  - Full-Stack App: `http://localhost:5000`

### 4. Run Automated Tests & Build
```bash
npm test
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server & MySQL connection health |
| `GET` | `/api/students` | List students (`search`, `department`, `status`, `year`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/api/students/stats` | Summary metrics & department breakdown |
| `GET` | `/api/students/export` | Export filtered students as CSV |
| `GET` | `/api/students/:id` | Get student by ID |
| `POST` | `/api/students` | Create student |
| `PUT` | `/api/students/:id` | Update student |
| `DELETE` | `/api/students/:id` | Delete student (cascades attendance) |
| `GET` | `/api/attendance` | Daily register (`date`, `search`, `department`) |
| `POST` | `/api/attendance/bulk` | Bulk save/upsert attendance for a date |
| `GET` | `/api/attendance/reports` | Historical attendance & per-student rates |
| `GET` | `/api/attendance/export` | Export filtered attendance report as CSV |
