import React from 'react';

const colors = {
  emerald: 'bg-emerald-50 text-emerald-700',
  sky: 'bg-sky-50 text-sky-700',
  red: 'bg-red-50 text-red-700',
  amber: 'bg-amber-50 text-amber-700',
};

export function StatusCount({ tone, value = 0, label }) {
  return <span className={`rounded-md px-2.5 py-1.5 ${colors[tone]}`}>{value || 0} {label}</span>;
}

export default function AttendanceCounts({ totals }) {
  return <span className="flex flex-wrap gap-2 text-xs font-bold">
    <StatusCount tone="emerald" value={totals.present} label="presentes" />
    <StatusCount tone="sky" value={totals.late} label="tardanzas" />
    <StatusCount tone="red" value={totals.absent} label="ausentes" />
    <StatusCount tone="amber" value={totals.excused} label="justificadas" />
  </span>;
}
