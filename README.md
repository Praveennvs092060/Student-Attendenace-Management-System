# ScholarSync — Full Stack Student & Attendance Management System (Weeks 1–4)

A progressive full-stack **Student Registration, Attendance & Management System** combining all four weekly internship projects:

- **Live Website (GitHub Pages — Upgraded for Week 4):** https://praveennvs092060.github.io/Student-Attendenace-Management-System/
- **GitHub Repository (All Weeks 1–4):** https://github.com/Praveennvs092060/Student-Attendenace-Management-System
- **Week 4 Dedicated Repository:** https://github.com/Praveennvs092060/-Full-Stack-Student-Management-System

---

## Repository Structure

| Week | Project | Location |
| --- | --- | --- |
| **Week 1** | Simple Attendance Management Website (HTML5, CSS3, JS) | [`week1-simple-attendance/`](week1-simple-attendance/) |
| **Week 2** | Student Registration & Attendance App (React.js + Vite) | [`week2-react-app/`](week2-react-app/) |
| **Week 3** | Student Management REST API (Node.js, Express.js, MySQL) | [`week3-rest-api/`](week3-rest-api/) |
| **Week 4** | **ScholarSync — Full Stack Student & Attendance System (React + Express + MySQL)** | [`week4-fullstack-app/`](week4-fullstack-app/) |
| **Live Root** | Built Week 4 React App served on GitHub Pages (`index.html`, `assets/`) | [`index.html`](index.html) |

---

## Week 4 Screenshots (Live Full-Stack MySQL App)

### 1. Students Directory & Live MySQL Analytics
![Week 4 Students Directory](screenshots/week4/dashboard.png)

### 2. Daily Attendance Register (MySQL Bulk Upsert)
![Week 4 Attendance Register](screenshots/week4/attendance-register.png)

### 3. Attendance Reports & Rate Analytics
![Week 4 Attendance Reports](screenshots/week4/attendance-reports.png)

---

## Quick Start — Week 4 Full Stack (`week4-fullstack-app/`)

1. **Install dependencies:**
   ```bash
   cd week4-fullstack-app
   npm run install:all
   ```
2. **Configure & seed MySQL (`scholarsync_sms_db`):**
   ```bash
   cp server/.env.example server/.env
   npm run db:init
   ```
3. **Run full-stack app:**
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:5000` (API + React frontend) or run `npm run dev` for Vite (`http://localhost:5173`) + Express (`http://localhost:5000`).
4. **Run automated tests:**
   ```bash
   npm test
   ```
