# AttendFlow — Student Registration & Attendance Management (React.js)

A modern, responsive **Student Registration & Attendance Management Application** built with **React.js** and **Vite**.

## Features

- **Student Registration & Form Validation**:
  - Validates Full Name, Roll / Student ID (unique), Email Address (format & uniqueness), 10-digit Phone Number, Course/Department, Year/Semester, and Gender with real-time inline error messages.
- **Student Directory & Details**:
  - View registered students in a responsive table, inspect individual profiles and attendance summaries in a details modal, search across fields, filter by course, edit existing records, and delete students with confirmation.
- **Attendance Register**:
  - Mark students as `Present`, `Late`, or `Absent` for any selected date, filter by search/course, apply bulk actions, and save to `localStorage`.
- **Dashboard & Reports**:
  - Daily attendance statistics, circular progress ring, date-range and status filters, and CSV export.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
