(function (global) {
  'use strict';

  function parseTime(value) {
    const [hours, minutes] = String(value || '00:00').split(':').map(Number);
    return (hours * 60) + minutes;
  }

  function computeStatus(record, policy, dateInfo = {}) {
    if (dateInfo.holiday) return 'Holiday';
    if (dateInfo.weeklyOff) return 'Weekly Off';
    if (dateInfo.leave) return 'Leave';
    if (!record?.checkIn) return 'Absent';
    const workHours = Number(record.hours || 0);
    if (workHours > 0 && workHours < Number(policy.halfDayHours || 4)) return 'Half Day';
    return 'Present';
  }

  function isLate(record, policy) {
    if (!record?.checkIn) return false;
    return parseTime(record.checkIn) > parseTime(policy.shiftStart) + Number(policy.graceMinutes || 0);
  }

  function monthSummary(employeeId, month, records, holidays = [], leaveDates = []) {
    const rows = (records || []).filter(row => row.employeeId === employeeId && row.date.startsWith(month));
    const summary = { present:0, leave:0, absent:0, late:0, halfDay:0, total:rows.length, overtimeHours:0 };
    rows.forEach(row => {
      if (row.status === 'Present') summary.present++;
      if (row.status === 'Leave' || leaveDates.includes(row.date)) summary.leave++;
      if (row.status === 'Absent') summary.absent++;
      if (row.late) summary.late++;
      if (row.status === 'Half Day') summary.halfDay++;
      summary.overtimeHours += Number(row.overtimeHours || 0);
    });
    return summary;
  }

  global.AttendanceRules = { computeStatus, isLate, monthSummary };
})(globalThis);
