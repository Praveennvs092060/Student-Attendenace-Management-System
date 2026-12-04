# AttendFlow — Simple Attendance Management Website

A lightweight, zero-build **Attendance Management System** built with semantic HTML5, CSS3, and vanilla JavaScript, persisting data locally in `localStorage`.

**Live Demo:** https://praveennvs092060.github.io/Student-Attendenace-Management-System/

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Attendance Register
![Attendance Register](screenshots/attendance-register.png)

### Students Directory
![Students Directory](screenshots/students-directory.png)

### History & Reports
![History & Reports](screenshots/history-reports.png)

## Files

- `index.html` — Single-page layout with Dashboard, Attendance Register, Students Directory, and History & Reports views.
- `styles.css` — Responsive dark-mode glassmorphic styling.
- `app.js` — Client-side state management, student CRUD, daily attendance marking, filtering, and CSV export.
- `screenshots/` — Screenshots of each application view.

## How to Run Locally

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8765
```

Then visit `http://127.0.0.1:8765/`.
