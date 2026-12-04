(() => {
  'use strict';

  const STORAGE_KEYS = {
    STUDENTS: 'attendflow_students_v1',
    ATTENDANCE: 'attendflow_attendance_v1',
    SEEDED: 'attendflow_seeded_v1',
  };

  const TAB_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Daily attendance overview and quick actions',
    },
    register: {
      title: 'Attendance Register',
      subtitle: 'Mark present, late, or absent for the selected date',
    },
    students: {
      title: 'Students Directory',
      subtitle: 'Manage enrolled students, classes, and IDs',
    },
    reports: {
      title: 'History & Reports',
      subtitle: 'Filter past attendance records and export CSV logs',
    },
  };

  const RING_CIRCUMFERENCE = 2 * Math.PI * 66;

  const state = {
    students: [],
    attendance: {},
    selectedDate: getLocalISODate(),
    draftAttendance: {},
    hasUnsavedChanges: false,
    activeTab: 'dashboard',
    confirmCallback: null,
  };

  const el = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    menuToggle: document.getElementById('menuToggle'),
    navItems: document.querySelectorAll('.nav-item'),
    tabViews: document.querySelectorAll('.tab-view'),
    pageTitle: document.getElementById('pageTitle'),
    pageSubtitle: document.getElementById('pageSubtitle'),
    globalDateInput: document.getElementById('globalDateInput'),

    statTotalStudents: document.getElementById('statTotalStudents'),
    statClassCount: document.getElementById('statClassCount'),
    statPresent: document.getElementById('statPresent'),
    statPresentDate: document.getElementById('statPresentDate'),
    statAbsent: document.getElementById('statAbsent'),
    statLateNote: document.getElementById('statLateNote'),
    statRate: document.getElementById('statRate'),
    statMarkedMeta: document.getElementById('statMarkedMeta'),
    breakdownDateLabel: document.getElementById('breakdownDateLabel'),
    attendanceRing: document.getElementById('attendanceRing'),
    ringPercent: document.getElementById('ringPercent'),
    barPresentCount: document.getElementById('barPresentCount'),
    barPresentFill: document.getElementById('barPresentFill'),
    barLateCount: document.getElementById('barLateCount'),
    barLateFill: document.getElementById('barLateFill'),
    barAbsentCount: document.getElementById('barAbsentCount'),
    barAbsentFill: document.getElementById('barAbsentFill'),
    barUnmarkedCount: document.getElementById('barUnmarkedCount'),
    barUnmarkedFill: document.getElementById('barUnmarkedFill'),
    quickTakeAttendance: document.getElementById('quickTakeAttendance'),
    quickAddStudent: document.getElementById('quickAddStudent'),
    quickExportCsv: document.getElementById('quickExportCsv'),

    registerSearch: document.getElementById('registerSearch'),
    registerClassFilter: document.getElementById('registerClassFilter'),
    markAllPresentBtn: document.getElementById('markAllPresentBtn'),
    markAllAbsentBtn: document.getElementById('markAllAbsentBtn'),
    saveAttendanceBtn: document.getElementById('saveAttendanceBtn'),
    regVisibleCount: document.getElementById('regVisibleCount'),
    unsavedIndicator: document.getElementById('unsavedIndicator'),
    registerTableBody: document.getElementById('registerTableBody'),
    registerEmptyState: document.getElementById('registerEmptyState'),

    studentForm: document.getElementById('studentForm'),
    studentFormTitle: document.getElementById('studentFormTitle'),
    editingStudentId: document.getElementById('editingStudentId'),
    studentName: document.getElementById('studentName'),
    studentRoll: document.getElementById('studentRoll'),
    studentClass: document.getElementById('studentClass'),
    studentEmail: document.getElementById('studentEmail'),
    studentSubmitBtn: document.getElementById('studentSubmitBtn'),
    cancelEditBtn: document.getElementById('cancelEditBtn'),
    studentsSearch: document.getElementById('studentsSearch'),
    directoryCountBadge: document.getElementById('directoryCountBadge'),
    studentsTableBody: document.getElementById('studentsTableBody'),
    studentsEmptyState: document.getElementById('studentsEmptyState'),

    reportsSearch: document.getElementById('reportsSearch'),
    reportStartDate: document.getElementById('reportStartDate'),
    reportEndDate: document.getElementById('reportEndDate'),
    reportStatusFilter: document.getElementById('reportStatusFilter'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    reportsTableBody: document.getElementById('reportsTableBody'),
    reportsEmptyState: document.getElementById('reportsEmptyState'),

    confirmModal: document.getElementById('confirmModal'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmMessage: document.getElementById('confirmMessage'),
    confirmCancelBtn: document.getElementById('confirmCancelBtn'),
    confirmProceedBtn: document.getElementById('confirmProceedBtn'),
    toastContainer: document.getElementById('toastContainer'),
  };

  function getLocalISODate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `stu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  function loadState() {
    try {
      const seeded = localStorage.getItem(STORAGE_KEYS.SEEDED);
      const rawStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      const rawAttendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);

      if (!seeded) {
        seedInitialData();
      } else {
        state.students = rawStudents ? JSON.parse(rawStudents) : [];
        state.attendance = rawAttendance ? JSON.parse(rawAttendance) : {};
      }
    } catch {
      state.students = [];
      state.attendance = {};
    }
    syncDraftWithSelectedDate();
  }

  function seedInitialData() {
    const today = getLocalISODate(0);
    const yesterday = getLocalISODate(-1);

    const sampleStudents = [
      { id: 'stu-1', name: 'Aarav Sharma', rollNumber: 'CS-101', className: 'Grade 10-A', email: 'aarav.sharma@school.edu' },
      { id: 'stu-2', name: 'Maya Lin', rollNumber: 'CS-102', className: 'Grade 10-A', email: 'maya.lin@school.edu' },
      { id: 'stu-3', name: 'Liam O’Connor', rollNumber: 'CS-103', className: 'Grade 10-B', email: 'liam.oconnor@school.edu' },
      { id: 'stu-4', name: 'Sofia Rodriguez', rollNumber: 'CS-104', className: 'Grade 10-B', email: 'sofia.r@school.edu' },
      { id: 'stu-5', name: 'Noah Patel', rollNumber: 'CS-105', className: 'Grade 10-A', email: 'noah.patel@school.edu' },
    ];

    const sampleAttendance = {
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

    state.students = sampleStudents;
    state.attendance = sampleAttendance;
    localStorage.setItem(STORAGE_KEYS.SEEDED, '1');
    saveStudents();
    saveAttendanceStore();
  }

  function saveStudents() {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(state.students));
  }

  function saveAttendanceStore() {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(state.attendance));
  }

  function syncDraftWithSelectedDate() {
    const savedForDate = state.attendance[state.selectedDate] || {};
    state.draftAttendance = { ...savedForDate };
    state.hasUnsavedChanges = false;
    updateUnsavedPill();
  }

  function updateUnsavedPill() {
    el.unsavedIndicator.classList.toggle('hidden', !state.hasUnsavedChanges);
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function openConfirmModal(title, message, proceedLabel, onConfirm) {
    el.confirmTitle.textContent = title;
    el.confirmMessage.textContent = message;
    el.confirmProceedBtn.textContent = proceedLabel || 'Confirm';
    state.confirmCallback = onConfirm;
    el.confirmModal.classList.remove('hidden');
  }

  function closeConfirmModal() {
    el.confirmModal.classList.add('hidden');
    state.confirmCallback = null;
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    el.navItems.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    el.tabViews.forEach((view) => {
      view.classList.toggle('active', view.id === `view-${tabId}`);
    });

    const meta = TAB_META[tabId] || TAB_META.dashboard;
    el.pageTitle.textContent = meta.title;
    el.pageSubtitle.textContent = meta.subtitle;

    closeMobileSidebar();
    renderAll();
  }

  function openMobileSidebar() {
    el.sidebar.classList.add('open');
    el.sidebarBackdrop.classList.add('show');
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove('open');
    el.sidebarBackdrop.classList.remove('show');
  }

  function renderDashboard() {
    const total = state.students.length;
    const classes = new Set(state.students.map((s) => s.className.trim()).filter(Boolean));
    const dateRecord = state.attendance[state.selectedDate] || {};

    let present = 0;
    let late = 0;
    let absent = 0;

    state.students.forEach((s) => {
      const status = dateRecord[s.id];
      if (status === 'present') present++;
      else if (status === 'late') late++;
      else if (status === 'absent') absent++;
    });

    const marked = present + late + absent;
    const unmarked = Math.max(0, total - marked);
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    el.statTotalStudents.textContent = total;
    el.statClassCount.textContent = `Across ${classes.size} ${classes.size === 1 ? 'class' : 'classes'}`;
    el.statPresent.textContent = present;
    el.statPresentDate.textContent = formatDisplayDate(state.selectedDate);
    el.statAbsent.textContent = absent;
    el.statLateNote.textContent = `${late} late`;
    el.statRate.textContent = `${rate}%`;
    el.statMarkedMeta.textContent = `${marked} of ${total} marked`;
    el.breakdownDateLabel.textContent = `Summary for ${formatDisplayDate(state.selectedDate)}`;

    const offset = RING_CIRCUMFERENCE - (rate / 100) * RING_CIRCUMFERENCE;
    el.attendanceRing.style.strokeDashoffset = String(offset);
    el.ringPercent.textContent = `${rate}%`;

    const pct = (count) => (total > 0 ? `${(count / total) * 100}%` : '0%');
    el.barPresentCount.textContent = present;
    el.barPresentFill.style.width = pct(present);
    el.barLateCount.textContent = late;
    el.barLateFill.style.width = pct(late);
    el.barAbsentCount.textContent = absent;
    el.barAbsentFill.style.width = pct(absent);
    el.barUnmarkedCount.textContent = unmarked;
    el.barUnmarkedFill.style.width = pct(unmarked);
  }

  function renderClassFilterOptions() {
    const currentVal = el.registerClassFilter.value;
    const classes = Array.from(
      new Set(state.students.map((s) => s.className.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    el.registerClassFilter.innerHTML = '';
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'All Classes';
    el.registerClassFilter.appendChild(allOpt);

    classes.forEach((cls) => {
      const opt = document.createElement('option');
      opt.value = cls;
      opt.textContent = cls;
      el.registerClassFilter.appendChild(opt);
    });

    el.registerClassFilter.value = classes.includes(currentVal) ? currentVal : 'all';
  }

  function getFilteredRegisterStudents() {
    const query = el.registerSearch.value.trim().toLowerCase();
    const clsFilter = el.registerClassFilter.value;

    return state.students.filter((s) => {
      const matchesClass = clsFilter === 'all' || s.className === clsFilter;
      const matchesQuery =
        !query ||
        s.name.toLowerCase().includes(query) ||
        s.rollNumber.toLowerCase().includes(query);
      return matchesClass && matchesQuery;
    });
  }

  function renderRegister() {
    renderClassFilterOptions();
    const list = getFilteredRegisterStudents();
    el.regVisibleCount.textContent = list.length;
    el.registerTableBody.innerHTML = '';

    if (list.length === 0) {
      el.registerEmptyState.classList.remove('hidden');
      return;
    }
    el.registerEmptyState.classList.add('hidden');

    list.forEach((student) => {
      const currentStatus = state.draftAttendance[student.id] || '';
      const tr = document.createElement('tr');

      const tdRoll = document.createElement('td');
      const rollBadge = document.createElement('span');
      rollBadge.className = 'roll-badge';
      rollBadge.textContent = student.rollNumber;
      tdRoll.appendChild(rollBadge);

      const tdStudent = document.createElement('td');
      const cell = document.createElement('div');
      cell.className = 'student-cell';
      const avatar = document.createElement('div');
      avatar.className = 'avatar';
      avatar.textContent = getInitials(student.name);
      const nameSpan = document.createElement('span');
      nameSpan.textContent = student.name;
      cell.append(avatar, nameSpan);
      tdStudent.appendChild(cell);

      const tdClass = document.createElement('td');
      tdClass.textContent = student.className;

      const tdStatus = document.createElement('td');
      const toggle = document.createElement('div');
      toggle.className = 'status-toggle';

      ['present', 'late', 'absent'].forEach((statusKey) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `status-btn${currentStatus === statusKey ? ' active' : ''}`;
        btn.dataset.status = statusKey;
        btn.textContent = statusKey.charAt(0).toUpperCase() + statusKey.slice(1);
        btn.addEventListener('click', () => {
          state.draftAttendance[student.id] = statusKey;
          state.hasUnsavedChanges = true;
          updateUnsavedPill();
          renderRegister();
        });
        toggle.appendChild(btn);
      });

      tdStatus.appendChild(toggle);
      tr.append(tdRoll, tdStudent, tdClass, tdStatus);
      el.registerTableBody.appendChild(tr);
    });
  }

  function renderStudentsDirectory() {
    const query = el.studentsSearch.value.trim().toLowerCase();
    const filtered = state.students.filter(
      (s) =>
        !query ||
        s.name.toLowerCase().includes(query) ||
        s.rollNumber.toLowerCase().includes(query) ||
        s.className.toLowerCase().includes(query) ||
        (s.email && s.email.toLowerCase().includes(query))
    );

    el.directoryCountBadge.textContent = `${state.students.length} ${state.students.length === 1 ? 'student' : 'students'}`;
    el.studentsTableBody.innerHTML = '';

    if (filtered.length === 0) {
      el.studentsEmptyState.classList.remove('hidden');
      return;
    }
    el.studentsEmptyState.classList.add('hidden');

    filtered.forEach((student) => {
      const tr = document.createElement('tr');

      const tdRoll = document.createElement('td');
      const rollBadge = document.createElement('span');
      rollBadge.className = 'roll-badge';
      rollBadge.textContent = student.rollNumber;
      tdRoll.appendChild(rollBadge);

      const tdName = document.createElement('td');
      const cell = document.createElement('div');
      cell.className = 'student-cell';
      const avatar = document.createElement('div');
      avatar.className = 'avatar';
      avatar.textContent = getInitials(student.name);
      const nameSpan = document.createElement('span');
      nameSpan.textContent = student.name;
      cell.append(avatar, nameSpan);
      tdName.appendChild(cell);

      const tdClass = document.createElement('td');
      tdClass.textContent = student.className;

      const tdEmail = document.createElement('td');
      tdEmail.textContent = student.email || '—';

      const tdActions = document.createElement('td');
      tdActions.className = 'text-right';
      const actions = document.createElement('div');
      actions.className = 'row-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'icon-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => startEditStudent(student));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'icon-btn delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => confirmDeleteStudent(student));

      actions.append(editBtn, deleteBtn);
      tdActions.appendChild(actions);

      tr.append(tdRoll, tdName, tdClass, tdEmail, tdActions);
      el.studentsTableBody.appendChild(tr);
    });
  }

  function getFilteredReportRows() {
    const query = el.reportsSearch.value.trim().toLowerCase();
    const startDate = el.reportStartDate.value;
    const endDate = el.reportEndDate.value;
    const statusFilter = el.reportStatusFilter.value;

    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    const rows = [];

    const dates = Object.keys(state.attendance).sort((a, b) => b.localeCompare(a));

    dates.forEach((date) => {
      if (startDate && date < startDate) return;
      if (endDate && date > endDate) return;

      const dayRecords = state.attendance[date] || {};
      Object.entries(dayRecords).forEach(([studentId, status]) => {
        const student = studentMap.get(studentId);
        if (!student) return;
        if (statusFilter !== 'all' && status !== statusFilter) return;

        if (
          query &&
          !student.name.toLowerCase().includes(query) &&
          !student.rollNumber.toLowerCase().includes(query) &&
          !student.className.toLowerCase().includes(query)
        ) {
          return;
        }

        rows.push({
          date,
          rollNumber: student.rollNumber,
          name: student.name,
          className: student.className,
          status,
        });
      });
    });

    return rows;
  }

  function renderReports() {
    const rows = getFilteredReportRows();
    el.reportsTableBody.innerHTML = '';

    if (rows.length === 0) {
      el.reportsEmptyState.classList.remove('hidden');
      return;
    }
    el.reportsEmptyState.classList.add('hidden');

    rows.forEach((row) => {
      const tr = document.createElement('tr');

      const tdDate = document.createElement('td');
      tdDate.textContent = row.date;

      const tdRoll = document.createElement('td');
      const rollBadge = document.createElement('span');
      rollBadge.className = 'roll-badge';
      rollBadge.textContent = row.rollNumber;
      tdRoll.appendChild(rollBadge);

      const tdName = document.createElement('td');
      tdName.textContent = row.name;

      const tdClass = document.createElement('td');
      tdClass.textContent = row.className;

      const tdStatus = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `status-pill ${row.status}`;
      pill.textContent = row.status;
      tdStatus.appendChild(pill);

      tr.append(tdDate, tdRoll, tdName, tdClass, tdStatus);
      el.reportsTableBody.appendChild(tr);
    });
  }

  function renderAll() {
    renderDashboard();
    renderRegister();
    renderStudentsDirectory();
    renderReports();
  }

  function resetStudentForm() {
    el.studentForm.reset();
    el.editingStudentId.value = '';
    el.studentFormTitle.textContent = 'Add Student';
    el.studentSubmitBtn.textContent = 'Add Student';
    el.cancelEditBtn.classList.add('hidden');
  }

  function startEditStudent(student) {
    el.editingStudentId.value = student.id;
    el.studentName.value = student.name;
    el.studentRoll.value = student.rollNumber;
    el.studentClass.value = student.className;
    el.studentEmail.value = student.email || '';
    el.studentFormTitle.textContent = 'Edit Student';
    el.studentSubmitBtn.textContent = 'Update Student';
    el.cancelEditBtn.classList.remove('hidden');
    el.studentName.focus();
  }

  function confirmDeleteStudent(student) {
    openConfirmModal(
      'Delete Student',
      `Remove ${student.name} (${student.rollNumber}) from the directory? This will also delete their recorded attendance history.`,
      'Delete',
      () => {
        state.students = state.students.filter((s) => s.id !== student.id);
        Object.keys(state.attendance).forEach((date) => {
          if (state.attendance[date] && student.id in state.attendance[date]) {
            delete state.attendance[date][student.id];
          }
        });
        if (student.id in state.draftAttendance) {
          delete state.draftAttendance[student.id];
        }

        if (el.editingStudentId.value === student.id) {
          resetStudentForm();
        }

        saveStudents();
        saveAttendanceStore();
        renderAll();
        showToast(`${student.name} was removed.`, 'success');
      }
    );
  }

  function handleStudentFormSubmit(e) {
    e.preventDefault();
    const name = el.studentName.value.trim();
    const rollNumber = el.studentRoll.value.trim();
    const className = el.studentClass.value.trim();
    const email = el.studentEmail.value.trim();
    const editingId = el.editingStudentId.value;

    if (!name || !rollNumber || !className) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    const duplicateRoll = state.students.some(
      (s) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase() && s.id !== editingId
    );
    if (duplicateRoll) {
      showToast(`Roll ID "${rollNumber}" is already assigned to another student.`, 'error');
      return;
    }

    if (editingId) {
      const idx = state.students.findIndex((s) => s.id === editingId);
      if (idx !== -1) {
        state.students[idx] = { ...state.students[idx], name, rollNumber, className, email };
        showToast(`Updated ${name}.`, 'success');
      }
    } else {
      state.students.push({
        id: generateId(),
        name,
        rollNumber,
        className,
        email,
      });
      showToast(`Added ${name} to the directory.`, 'success');
    }

    saveStudents();
    resetStudentForm();
    renderAll();
  }

  function bulkMarkVisible(status) {
    const visible = getFilteredRegisterStudents();
    if (visible.length === 0) {
      showToast('No visible students to mark.', 'error');
      return;
    }
    visible.forEach((student) => {
      state.draftAttendance[student.id] = status;
    });
    state.hasUnsavedChanges = true;
    updateUnsavedPill();
    renderRegister();
    showToast(`Marked ${visible.length} students as ${status}. Click Save Attendance to persist.`, 'info');
  }

  function saveCurrentAttendance() {
    state.attendance[state.selectedDate] = { ...state.draftAttendance };
    saveAttendanceStore();
    state.hasUnsavedChanges = false;
    updateUnsavedPill();
    renderAll();
    showToast(`Attendance saved for ${formatDisplayDate(state.selectedDate)}.`, 'success');
  }

  function escapeCsvCell(value) {
    const str = String(value ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportReportsCsv() {
    const rows = getFilteredReportRows();
    if (rows.length === 0) {
      showToast('No attendance records available to export.', 'error');
      return;
    }

    const header = ['Date', 'Roll ID', 'Student Name', 'Class', 'Status'];
    const csvLines = [
      header.map(escapeCsvCell).join(','),
      ...rows.map((r) =>
        [r.date, r.rollNumber, r.name, r.className, r.status].map(escapeCsvCell).join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-report-${getLocalISODate()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} attendance records.`, 'success');
  }

  function bindEvents() {
    el.navItems.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    el.menuToggle.addEventListener('click', openMobileSidebar);
    el.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    el.globalDateInput.value = state.selectedDate;
    el.globalDateInput.addEventListener('change', (e) => {
      const nextDate = e.target.value;
      if (!nextDate) return;

      const applyDateChange = () => {
        state.selectedDate = nextDate;
        syncDraftWithSelectedDate();
        renderAll();
      };

      if (state.hasUnsavedChanges) {
        openConfirmModal(
          'Discard Unsaved Changes?',
          'You have unsaved changes in the Attendance Register. Switching dates will discard them.',
          'Discard & Switch',
          applyDateChange
        );
        el.globalDateInput.value = state.selectedDate;
        const originalOnConfirm = state.confirmCallback;
        state.confirmCallback = () => {
          el.globalDateInput.value = nextDate;
          originalOnConfirm();
        };
      } else {
        applyDateChange();
      }
    });

    el.quickTakeAttendance.addEventListener('click', () => switchTab('register'));
    el.quickAddStudent.addEventListener('click', () => {
      switchTab('students');
      el.studentName.focus();
    });
    el.quickExportCsv.addEventListener('click', exportReportsCsv);

    el.registerSearch.addEventListener('input', renderRegister);
    el.registerClassFilter.addEventListener('change', renderRegister);
    el.markAllPresentBtn.addEventListener('click', () => bulkMarkVisible('present'));
    el.markAllAbsentBtn.addEventListener('click', () => bulkMarkVisible('absent'));
    el.saveAttendanceBtn.addEventListener('click', saveCurrentAttendance);

    el.studentForm.addEventListener('submit', handleStudentFormSubmit);
    el.cancelEditBtn.addEventListener('click', resetStudentForm);
    el.studentsSearch.addEventListener('input', renderStudentsDirectory);

    el.reportsSearch.addEventListener('input', renderReports);
    el.reportStartDate.addEventListener('change', renderReports);
    el.reportEndDate.addEventListener('change', renderReports);
    el.reportStatusFilter.addEventListener('change', renderReports);
    el.exportCsvBtn.addEventListener('click', exportReportsCsv);

    el.confirmCancelBtn.addEventListener('click', closeConfirmModal);
    el.confirmProceedBtn.addEventListener('click', () => {
      const cb = state.confirmCallback;
      closeConfirmModal();
      if (typeof cb === 'function') cb();
    });
    el.confirmModal.addEventListener('click', (e) => {
      if (e.target === el.confirmModal) closeConfirmModal();
    });
  }

  loadState();
  bindEvents();
  renderAll();
})();
