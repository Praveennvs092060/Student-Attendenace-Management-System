import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './components/Dashboard';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import StudentDetailModal from './components/StudentDetailModal';
import AttendanceRegister from './components/AttendanceRegister';
import Reports from './components/Reports';
import ConfirmModal from './components/ConfirmModal';
import ToastContainer from './components/ToastContainer';
import { formatDisplayDate, getLocalISODate } from './utils/date';
import { loadInitialData, persistAttendance, persistStudents } from './utils/storage';

const TAB_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Daily attendance and student enrollment overview',
  },
  students: {
    title: 'Students & Registration',
    subtitle: 'Register new students, validate details, search, edit, or delete records',
  },
  register: {
    title: 'Attendance Register',
    subtitle: 'Mark present, late, or absent for the selected date',
  },
  reports: {
    title: 'History & Reports',
    subtitle: 'Filter past attendance records and export CSV logs',
  },
};

function generateId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `stu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function App() {
  const [initial] = useState(() => loadInitialData());
  const [students, setStudents] = useState(initial.students);
  const [attendance, setAttendance] = useState(initial.attendance);
  const [selectedDate, setSelectedDate] = useState(() => getLocalISODate());
  const [draftAttendance, setDraftAttendance] = useState(
    () => initial.attendance[getLocalISODate()] || {}
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [detailStudent, setDetailStudent] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: '',
    message: '',
    proceedLabel: 'Confirm',
    onConfirm: null,
  });

  useEffect(() => {
    persistStudents(students);
  }, [students]);

  useEffect(() => {
    persistAttendance(attendance);
  }, [attendance]);

  const showToast = (message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleDateChange = (nextDate) => {
    if (!nextDate) return;

    const applyDate = () => {
      setSelectedDate(nextDate);
      setDraftAttendance({ ...(attendance[nextDate] || {}) });
      setHasUnsavedChanges(false);
    };

    if (hasUnsavedChanges) {
      setConfirmModal({
        open: true,
        title: 'Discard Unsaved Changes?',
        message:
          'You have unsaved changes in the Attendance Register. Switching dates will discard them.',
        proceedLabel: 'Discard & Switch',
        onConfirm: applyDate,
      });
    } else {
      applyDate();
    }
  };

  const handleSaveStudent = (studentData, editingId) => {
    if (editingId) {
      setStudents((prev) =>
        prev.map((s) => (s.id === editingId ? { ...s, ...studentData } : s))
      );
      setEditingStudent(null);
      showToast(`Updated ${studentData.name}.`, 'success');
    } else {
      const newStudent = {
        id: generateId(),
        ...studentData,
        registeredAt: getLocalISODate(),
      };
      setStudents((prev) => [newStudent, ...prev]);
      showToast(`Registered ${studentData.name}.`, 'success');
    }
  };

  const handleDeleteStudent = (student) => {
    setConfirmModal({
      open: true,
      title: 'Delete Student',
      message: `Remove ${student.name} (${student.rollNumber})? This will also remove their recorded attendance history.`,
      proceedLabel: 'Delete',
      onConfirm: () => {
        setStudents((prev) => prev.filter((s) => s.id !== student.id));
        setAttendance((prev) => {
          const next = {};
          Object.entries(prev).forEach(([date, dayMap]) => {
            if (dayMap && student.id in dayMap) {
              const { [student.id]: _removed, ...rest } = dayMap;
              next[date] = rest;
            } else {
              next[date] = dayMap;
            }
          });
          return next;
        });
        setDraftAttendance((prev) => {
          const { [student.id]: _removed, ...rest } = prev;
          return rest;
        });
        if (editingStudent?.id === student.id) {
          setEditingStudent(null);
        }
        if (detailStudent?.id === student.id) {
          setDetailStudent(null);
        }
        showToast(`${student.name} was removed.`, 'success');
      },
    });
  };

  const handleMarkStatus = (studentId, status) => {
    setDraftAttendance((prev) => ({ ...prev, [studentId]: status }));
    setHasUnsavedChanges(true);
  };

  const handleBulkMark = (visibleStudents, status) => {
    if (visibleStudents.length === 0) {
      showToast('No visible students to mark.', 'error');
      return;
    }
    setDraftAttendance((prev) => {
      const next = { ...prev };
      visibleStudents.forEach((s) => {
        next[s.id] = status;
      });
      return next;
    });
    setHasUnsavedChanges(true);
    showToast(
      `Marked ${visibleStudents.length} students as ${status}. Click Save Attendance to persist.`,
      'info'
    );
  };

  const handleSaveAttendance = () => {
    setAttendance((prev) => ({
      ...prev,
      [selectedDate]: { ...draftAttendance },
    }));
    setHasUnsavedChanges(false);
    showToast(`Attendance saved for ${formatDisplayDate(selectedDate)}.`, 'success');
  };

  const exportCsvRows = (rows) => {
    if (rows.length === 0) {
      showToast('No attendance records available to export.', 'error');
      return;
    }
    const header = ['Date', 'Roll ID', 'Student Name', 'Course', 'Status'];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...rows.map((r) =>
        [r.date, r.rollNumber, r.name, r.course, r.status].map(escapeCsvCell).join(',')
      ),
    ];

    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-report-${getLocalISODate()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} attendance records.`, 'success');
  };

  const exportAllCsv = () => {
    const studentMap = new Map(students.map((s) => [s.id, s]));
    const rows = [];
    Object.keys(attendance)
      .sort((a, b) => b.localeCompare(a))
      .forEach((date) => {
        Object.entries(attendance[date] || {}).forEach(([studentId, status]) => {
          const student = studentMap.get(studentId);
          if (!student) return;
          rows.push({
            date,
            rollNumber: student.rollNumber,
            name: student.name,
            course: student.course,
            status,
          });
        });
      });
    exportCsvRows(rows);
  };

  const meta = TAB_META[activeTab] || TAB_META.dashboard;

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        studentCount={students.length}
      />

      <div className="main-wrapper">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          selectedDate={selectedDate}
          onDateChange={handleDateChange}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="content">
          {activeTab === 'dashboard' && (
            <Dashboard
              students={students}
              attendance={attendance}
              selectedDate={selectedDate}
              onNavigate={setActiveTab}
              onExportCsv={exportAllCsv}
            />
          )}

          {activeTab === 'students' && (
            <div className="tab-view active">
              <div className="students-layout">
                <StudentForm
                  existingStudents={students}
                  editingStudent={editingStudent}
                  onSaveStudent={handleSaveStudent}
                  onCancelEdit={() => setEditingStudent(null)}
                />
                <StudentList
                  students={students}
                  onViewStudent={setDetailStudent}
                  onEditStudent={setEditingStudent}
                  onDeleteStudent={handleDeleteStudent}
                />
              </div>
            </div>
          )}

          {activeTab === 'register' && (
            <AttendanceRegister
              students={students}
              draftAttendance={draftAttendance}
              hasUnsavedChanges={hasUnsavedChanges}
              onMarkStatus={handleMarkStatus}
              onBulkMark={handleBulkMark}
              onSaveAttendance={handleSaveAttendance}
            />
          )}

          {activeTab === 'reports' && (
            <Reports
              students={students}
              attendance={attendance}
              onExportRows={exportCsvRows}
            />
          )}
        </main>
      </div>

      <StudentDetailModal
        student={detailStudent}
        attendance={attendance}
        onClose={() => setDetailStudent(null)}
        onEdit={(student) => {
          setActiveTab('students');
          setEditingStudent(student);
        }}
      />

      <ConfirmModal
        modalState={confirmModal}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
        onConfirm={() => {
          const cb = confirmModal.onConfirm;
          setConfirmModal((prev) => ({ ...prev, open: false }));
          if (typeof cb === 'function') cb();
        }}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
