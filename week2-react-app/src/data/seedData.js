import { getLocalISODate } from '../utils/date';

export const COURSES = [
  'B.Tech Computer Science',
  'B.Tech Electronics',
  'B.Sc Data Science',
  'BCA Applications',
  'BBA Management',
];

export const YEARS = [
  '1st Year / Sem 1-2',
  '2nd Year / Sem 3-4',
  '3rd Year / Sem 5-6',
  '4th Year / Sem 7-8',
];

export const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

export function createSeedStudents() {
  return [
    {
      id: 'stu-1',
      name: 'Aarav Sharma',
      rollNumber: 'CS-101',
      email: 'aarav.sharma@university.edu',
      phone: '9876543210',
      course: 'B.Tech Computer Science',
      year: '2nd Year / Sem 3-4',
      gender: 'Male',
      registeredAt: getLocalISODate(-14),
    },
    {
      id: 'stu-2',
      name: 'Maya Lin',
      rollNumber: 'CS-102',
      email: 'maya.lin@university.edu',
      phone: '9823456712',
      course: 'B.Tech Computer Science',
      year: '2nd Year / Sem 3-4',
      gender: 'Female',
      registeredAt: getLocalISODate(-12),
    },
    {
      id: 'stu-3',
      name: 'Liam O’Connor',
      rollNumber: 'DS-201',
      email: 'liam.oconnor@university.edu',
      phone: '9765432109',
      course: 'B.Sc Data Science',
      year: '1st Year / Sem 1-2',
      gender: 'Male',
      registeredAt: getLocalISODate(-9),
    },
    {
      id: 'stu-4',
      name: 'Sofia Rodriguez',
      rollNumber: 'EC-304',
      email: 'sofia.rodriguez@university.edu',
      phone: '9911223344',
      course: 'B.Tech Electronics',
      year: '3rd Year / Sem 5-6',
      gender: 'Female',
      registeredAt: getLocalISODate(-6),
    },
    {
      id: 'stu-5',
      name: 'Noah Patel',
      rollNumber: 'BCA-110',
      email: 'noah.patel@university.edu',
      phone: '9845012345',
      course: 'BCA Applications',
      year: '1st Year / Sem 1-2',
      gender: 'Male',
      registeredAt: getLocalISODate(-3),
    },
  ];
}

export function createSeedAttendance() {
  const today = getLocalISODate(0);
  const yesterday = getLocalISODate(-1);
  return {
    [today]: {
      'stu-1': 'present',
      'stu-2': 'present',
      'stu-3': 'late',
      'stu-4': 'present',
      'stu-5': 'absent',
    },
    [yesterday]: {
      'stu-1': 'present',
      'stu-2': 'present',
      'stu-3': 'present',
      'stu-4': 'absent',
      'stu-5': 'present',
    },
  };
}
