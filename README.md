# Student Attendance & Management System

A progressive full-stack **Student Registration & Attendance Management** project containing:

1. **Simple Attendance Website (Root — HTML5, CSS3, Vanilla JS)**  
   Live on GitHub Pages: https://praveennvs092060.github.io/Student-Attendenace-Management-System/
2. **Week 2 — Student Registration & Management App (React.js + Vite)** → [`week2-react-app/`](week2-react-app/)
3. **Week 3 — Student Management REST API (Node.js, Express.js, MySQL)** → [`week3-rest-api/`](week3-rest-api/)

---

## Repository Structure

```text
├── index.html                  # Simple Attendance Management SPA
├── styles.css                  # Responsive dark-mode glassmorphic UI
├── app.js                      # Client-side state, LocalStorage sync, CSV export
├── screenshots/                # Screenshots of the web interface
├── week2-react-app/            # Week 2: React.js Student Registration & Attendance App
│   ├── src/
│   │   ├── components/         # Modular React components (Form, List, DetailModal, Register, Reports, Dashboard)
│   │   ├── utils/              # Validation, storage, and date helpers
│   │   └── data/               # Sample seed data
│   ├── package.json
│   └── vite.config.js
└── week3-rest-api/             # Week 3: Node.js + Express + MySQL REST API
    ├── src/
    │   ├── config/db.js        # MySQL connection pool & schema bootstrap
    │   ├── controllers/        # Register, Retrieve, Update, Delete handlers
    │   ├── routes/             # /api/students router
    │   ├── utils/validation.js # Payload validation
    │   ├── app.js              # Express setup & /api/health
    │   └── server.js           # Server entry point
    ├── postman/                # Postman v2.1 collection for API testing
    ├── schema.sql              # MySQL database & students table DDL
    ├── .env.example
    └── package.json
```

---

## Screenshots (Web UI)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Attendance Register
![Attendance Register](screenshots/attendance-register.png)

### Students Directory
![Students Directory](screenshots/students-directory.png)

### History & Reports
![History & Reports](screenshots/history-reports.png)

---

## Quick Start

### 1. Simple Website (Root)
Open `index.html` directly in a browser, or run:
```bash
python -m http.server 8765
```

### 2. Week 2 — React.js App (`week2-react-app/`)
```bash
cd week2-react-app
npm install
npm run dev
```

### 3. Week 3 — Node.js + Express + MySQL REST API (`week3-rest-api/`)
```bash
cd week3-rest-api
cp .env.example .env
npm install
npm start
```
Then import `week3-rest-api/postman/Student_Management_API.postman_collection.json` into Postman to test all `/api/students` CRUD endpoints and `/api/health`.
