import { Search, RotateCcw } from 'lucide-react';

export const DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Business Analytics',
];

export const STATUSES = ['Active', 'On Leave', 'Graduated', 'Probation'];

export default function SearchFilterBar({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  status,
  onStatusChange,
  year,
  onYearChange,
  onReset,
  hasActiveFilters,
}) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <Search size={16} className="search-icon" />
        <input
          type="search"
          className="input"
          placeholder="Search by name, roll no, email, or department..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search students"
        />
      </div>

      <div className="filters-group">
        <select
          className="select"
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
          aria-label="Filter by department"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={year}
          onChange={(e) => onYearChange(e.target.value)}
          aria-label="Filter by year of study"
        >
          <option value="All">All Years</option>
          <option value="1">Year 1</option>
          <option value="2">Year 2</option>
          <option value="3">Year 3</option>
          <option value="4">Year 4</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost" onClick={onReset}>
            <RotateCcw size={15} />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
