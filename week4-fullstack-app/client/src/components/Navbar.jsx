import { GraduationCap, Download, Plus, Database, Users, CalendarCheck, BarChart3 } from 'lucide-react';

export default function Navbar({
  dbInfo,
  activeTab,
  onTabChange,
  onAddClick,
  onExportClick,
}) {
  const driver = dbInfo?.driver;
  const isMysql = driver === 'mysql';
  const isLocal = driver === 'localStorage';

  const badgeLabel = isMysql
    ? 'MySQL Connected'
    : isLocal
      ? 'Browser Preview'
      : 'Demo Store (In-Memory)';

  const badgeClass = isMysql ? 'mysql' : isLocal ? 'preview' : 'memory';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-mark">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="brand-title">ScholarSync</h1>
            <p className="brand-subtitle">Full Stack Student & Attendance Management</p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main Navigation">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => onTabChange('students')}
          >
            <Users size={16} />
            Students Directory
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => onTabChange('attendance')}
          >
            <CalendarCheck size={16} />
            Attendance Register
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => onTabChange('reports')}
          >
            <BarChart3 size={16} />
            Attendance Reports
          </button>
        </nav>

        <div className="topbar-actions">
          <span
            className={`db-badge ${badgeClass}`}
            title={
              isMysql
                ? `Connected to MySQL (${dbInfo.database} @ ${dbInfo.host}:${dbInfo.port})`
                : dbInfo?.fallbackReason || 'In-memory mode'
            }
          >
            <span className="db-dot" />
            <Database size={14} />
            {badgeLabel}
          </span>

          <button type="button" className="btn btn-secondary" onClick={onExportClick}>
            <Download size={16} />
            Export CSV
          </button>

          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            Add Student
          </button>
        </div>
      </div>
    </header>
  );
}
