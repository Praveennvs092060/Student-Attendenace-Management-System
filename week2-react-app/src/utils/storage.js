import { createSeedAttendance, createSeedStudents } from '../data/seedData';

const STORAGE_KEYS = {
  STUDENTS: 'attendflow_react_students_v1',
  ATTENDANCE: 'attendflow_react_attendance_v1',
  SEEDED: 'attendflow_react_seeded_v1',
};

export function loadInitialData() {
  try {
    const isSeeded = localStorage.getItem(STORAGE_KEYS.SEEDED);
    if (!isSeeded) {
      const students = createSeedStudents();
      const attendance = createSeedAttendance();
      localStorage.setItem(STORAGE_KEYS.SEEDED, '1');
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
      return { students, attendance };
    }

    const rawStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    const rawAttendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return {
      students: rawStudents ? JSON.parse(rawStudents) : [],
      attendance: rawAttendance ? JSON.parse(rawAttendance) : {},
    };
  } catch {
    return { students: [], attendance: {} };
  }
}

export function persistStudents(students) {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
}

export function persistAttendance(attendance) {
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
}
