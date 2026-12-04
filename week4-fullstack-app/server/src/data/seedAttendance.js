function getRecentDateStrings(daysAgoList = [0, 1, 2]) {
  const base = new Date();
  return daysAgoList.map((daysAgo) => {
    const d = new Date(base);
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });
}

/**
 * Generates deterministic initial attendance entries for seeded students.
 */
function buildSeedAttendance(students) {
  const dates = getRecentDateStrings([2, 1, 0]);
  const statuses = ['Present', 'Present', 'Present', 'Late', 'Absent'];
  const entries = [];

  students.forEach((student, idx) => {
    if (student.status === 'Graduated') return;
    dates.forEach((dateStr, dIdx) => {
      const status =
        student.status === 'On Leave'
          ? 'Absent'
          : statuses[(idx + dIdx) % statuses.length];
      const remarks =
        status === 'Late'
          ? 'Arrived 10 mins after start'
          : status === 'Absent'
            ? student.status === 'On Leave'
              ? 'Approved academic leave'
              : 'Notified absence'
            : '';
      entries.push({
        student_id: student.id,
        roll_number: student.roll_number,
        attendance_date: dateStr,
        status,
        remarks,
      });
    });
  });

  return entries;
}

module.exports = { getRecentDateStrings, buildSeedAttendance };
