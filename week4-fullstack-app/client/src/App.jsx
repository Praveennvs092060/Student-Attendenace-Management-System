import { useCallback, useEffect, useState } from 'react';
import {
  createStudent,
  deleteStudent,
  exportAttendanceCsv,
  exportStudentsCsv,
  fetchStats,
  fetchStudents,
  getHealth,
  updateStudent,
} from './services/api';
import Navbar from './components/Navbar';
import StatsCards from './components/StatsCards';
import SearchFilterBar from './components/SearchFilterBar';
import StudentTable from './components/StudentTable';
import StudentModal from './components/StudentModal';
import StudentDetailDrawer from './components/StudentDetailDrawer';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import AttendanceRegister from './components/AttendanceRegister';
import AttendanceReports from './components/AttendanceReports';
import Toast from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('students');
  const [dbInfo, setDbInfo] = useState(null);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 8, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, Filter, Sort, Page
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [status, setStatus] = useState('All');
  const [year, setYear] = useState('All');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modals & Drawers
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadHealthAndStats = useCallback(async () => {
    try {
      const healthData = await getHealth();
      setDbInfo(healthData.database);
      const statsData = await fetchStats();
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load health/stats:', err);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStudents({
        search: debouncedSearch,
        department,
        status,
        year,
        sortBy,
        sortOrder,
        page,
        limit: 8,
      });
      setStudents(data.students);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Could not reach the backend server.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, department, status, year, sortBy, sortOrder, page]);

  useEffect(() => {
    loadHealthAndStats().then(() => {
      loadStudents();
    });
  }, [loadHealthAndStats, loadStudents]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartment('All');
    setStatus('All');
    setYear('All');
    setSortBy('created_at');
    setSortOrder('desc');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    searchInput.trim() || department !== 'All' || status !== 'All' || year !== 'All'
  );

  const handleExport = () => {
    if (activeTab === 'students') {
      exportStudentsCsv({
        search: debouncedSearch,
        department,
        status,
        year,
        sortBy,
        sortOrder,
      });
    } else {
      exportAttendanceCsv({ department });
    }
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    setSaving(true);
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, payload);
        showToast(`Updated ${payload.first_name} ${payload.last_name}'s record.`);
      } else {
        await createStudent(payload);
        showToast(`Added ${payload.first_name} ${payload.last_name} to roster.`);
        setPage(1);
      }
      setModalOpen(false);
      setEditingStudent(null);
      await Promise.all([loadStudents(), loadHealthAndStats()]);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setDeleting(true);
    try {
      await deleteStudent(deletingStudent.id);
      showToast(`Removed ${deletingStudent.first_name} ${deletingStudent.last_name}.`);
      setDeletingStudent(null);
      await Promise.all([loadStudents(), loadHealthAndStats()]);
    } catch (err) {
      showToast(err.message || 'Failed to delete student.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        dbInfo={dbInfo}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddClick={handleOpenAdd}
        onExportClick={handleExport}
      />

      <main className="main-content">
        {activeTab === 'students' && (
          <>
            <StatsCards
              stats={stats}
              activeDepartment={department}
              onSelectDepartment={(dept) => {
                setDepartment(dept);
                setPage(1);
              }}
            />

            <section className="panel" aria-label="Student Directory">
              <SearchFilterBar
                search={searchInput}
                onSearchChange={setSearchInput}
                department={department}
                onDepartmentChange={(val) => {
                  setDepartment(val);
                  setPage(1);
                }}
                status={status}
                onStatusChange={(val) => {
                  setStatus(val);
                  setPage(1);
                }}
                year={year}
                onYearChange={(val) => {
                  setYear(val);
                  setPage(1);
                }}
                onReset={handleResetFilters}
                hasActiveFilters={hasActiveFilters}
              />

              <StudentTable
                students={students}
                loading={loading}
                error={error}
                pagination={pagination}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
                onPageChange={setPage}
                onView={setViewingStudent}
                onEdit={handleOpenEdit}
                onDelete={setDeletingStudent}
                onRetry={loadStudents}
              />
            </section>
          </>
        )}

        {activeTab === 'attendance' && <AttendanceRegister onToast={showToast} />}

        {activeTab === 'reports' && (
          <AttendanceReports
            onExportAttendance={(filters) => exportAttendanceCsv(filters)}
            onToast={showToast}
          />
        )}
      </main>

      <StudentModal
        isOpen={modalOpen}
        student={editingStudent}
        onClose={() => {
          setModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        saving={saving}
      />

      <StudentDetailDrawer
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeletingStudent}
      />

      <ConfirmDeleteModal
        student={deletingStudent}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
