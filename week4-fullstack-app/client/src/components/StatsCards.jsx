import { Users, UserCheck, Award, Building2 } from 'lucide-react';

export default function StatsCards({ stats, activeDepartment, onSelectDepartment }) {
  const totalStudents = stats?.totalStudents ?? 0;
  const activeStudents = stats?.activeStudents ?? 0;
  const averageGpa = stats?.averageGpa ?? 0;
  const departmentCount = stats?.departmentCount ?? 0;
  const graduatedStudents = stats?.graduatedStudents ?? 0;
  const byDepartment = stats?.byDepartment ?? [];

  return (
    <>
      <section className="stats-grid" aria-label="Student Summary Metrics">
        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Total Students</span>
            <div className="stat-icon">
              <Users size={18} />
            </div>
          </div>
          <div className="stat-value">{totalStudents}</div>
          <div className="stat-foot">{graduatedStudents} graduated alumni</div>
        </article>

        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Active Enrollment</span>
            <div className="stat-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
              <UserCheck size={18} />
            </div>
          </div>
          <div className="stat-value">{activeStudents}</div>
          <div className="stat-foot">
            {totalStudents > 0
              ? `${Math.round((activeStudents / totalStudents) * 100)}% of total roster`
              : 'No students enrolled'}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Average CGPA</span>
            <div className="stat-icon" style={{ background: '#fffbeb', color: '#b45309' }}>
              <Award size={18} />
            </div>
          </div>
          <div className="stat-value">{Number(averageGpa).toFixed(2)}</div>
          <div className="stat-foot">Scale out of 10.00</div>
        </article>

        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Departments</span>
            <div className="stat-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
              <Building2 size={18} />
            </div>
          </div>
          <div className="stat-value">{departmentCount}</div>
          <div className="stat-foot">Active academic programs</div>
        </article>
      </section>

      {byDepartment.length > 0 && (
        <section className="dept-strip" aria-label="Department Quick Filters">
          <span className="stat-label" style={{ margin: 0 }}>
            By Department
          </span>
          <div className="dept-pills">
            <button
              type="button"
              className={`dept-chip ${activeDepartment === 'All' ? 'active' : ''}`}
              onClick={() => onSelectDepartment('All')}
            >
              All Departments
              <span className="dept-count">{totalStudents}</span>
            </button>
            {byDepartment.map((item) => (
              <button
                key={item.department}
                type="button"
                className={`dept-chip ${activeDepartment === item.department ? 'active' : ''}`}
                onClick={() =>
                  onSelectDepartment(
                    activeDepartment === item.department ? 'All' : item.department
                  )
                }
                title={`Avg CGPA: ${Number(item.avgGpa).toFixed(2)}`}
              >
                {item.department}
                <span className="dept-count">{item.count}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
