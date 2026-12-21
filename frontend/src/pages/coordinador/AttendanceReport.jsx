import React, { useState } from 'react';
import AttendanceCounts from '../../components/AttendanceCounts';
import FilterBar from '../../components/ui/FilterBar';
import PaginatedTable from '../../components/ui/PaginatedTable';
import SearchInput from '../../components/ui/SearchInput';
import { inputClass } from '../../components/ui/FormField';
import { pageRows } from '../../utils/coordinatorPresentation';
import { downloadCsv } from '../../utils/exportCsv';

const dateFormatter = new Intl.DateTimeFormat('es-DO', { dateStyle: 'long', timeZone: 'UTC' });
const formatDate = (date) => dateFormatter.format(new Date(date));
const normalize = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const statuses = {
  P: { label: 'Presente', className: 'bg-emerald-50 text-emerald-700' },
  T: { label: 'Tardanza', className: 'bg-sky-50 text-sky-700' },
  A: { label: 'Ausente', className: 'bg-red-50 text-red-700' },
  E: { label: 'Justificada', className: 'bg-amber-50 text-amber-700' },
};
const fields = [
  { key: 'enrollment_no', label: 'Matrícula', value: (row) => row.enrollment_no },
  { key: 'name', label: 'Estudiante', value: (row) => `${row.last_name}, ${row.name}` },
  { key: 'subject', label: 'Materia', value: (row) => row.subject || 'Sin materia (histórico)' },
  { key: 'date', label: 'Fecha', value: (row) => row.date, render: (row) => formatDate(row.date) },
  { key: 'code', label: 'Estado', value: (row) => statuses[row.code]?.label || row.code, render: (row) => (
    <span className={`inline-flex rounded-md px-2.5 py-1.5 text-xs font-bold ${statuses[row.code]?.className || 'bg-slate-100 text-slate-700'}`}>
      {statuses[row.code]?.label || row.code}
    </span>
  ) },
];
const columns = fields.map(({ render, value, ...field }) => ({ ...field, render: render ?? value }));

export default function AttendanceReport({ report, date, onDateChange }) {
  const [view, setView] = useState('daily');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const selectedDate = date || report.data?.date || '';
  const selectedDay = report.data?.attendance_days?.find((day) => day.date === selectedDate);
  const rows = (report.data?.attendance || []).filter((row) => (
    fields.some((field) => normalize(field.value(row)).includes(normalize(search.trim())))
  ));
  const history = pageRows(report.data?.attendance_days || [], page, 15);

  return <>
    <div role="group" aria-label="Vista de asistencia" className="mb-4 inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
      {[['daily', 'Registro diario'], ['history', 'Historial de asistencia']].map(([key, label]) => (
        <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}
          className={`rounded-md px-4 py-2 text-sm font-bold ${view === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
          {label}
        </button>
      ))}
    </div>
    {view === 'daily' ? <>
      <FilterBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar estudiante, matrícula o materia…" className="min-w-52 flex-1" />
        <label className="block w-full text-xs font-bold text-slate-600 sm:w-48">
          Fecha
          <input type="date" className={`${inputClass} mt-1`} value={selectedDate} onChange={(event) => onDateChange(event.target.value)} />
        </label>
      </FilterBar>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-slate-900">{selectedDate ? formatDate(selectedDate) : 'Asistencia del día'}</h3>
          <p className="text-xs text-slate-500">Totales de registros del día por estado</p>
        </div>
        {report.isSuccess && <AttendanceCounts totals={selectedDay || {}} />}
        <button type="button" disabled={!rows.length} onClick={() => downloadCsv('reporte-coordinador-attendance', [
          fields.map((field) => field.label), ...rows.map((row) => fields.map((field) => field.value(row))),
        ])} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold disabled:opacity-40">
          Exportar CSV
        </button>
      </div>
      <PaginatedTable rows={rows} columns={columns} resetKey={`${selectedDate}:${search}`} rowKey={(row) => row.id}
        loading={report.isLoading} emptyTitle={search ? 'No hay registros que coincidan con la búsqueda.' : 'No hay asistencia guardada para este día.'} />
    </> : (
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h3 className="border-b border-slate-100 px-5 py-4 font-extrabold text-slate-900">Días con asistencia registrada</h3>
        {report.isLoading ? <p className="p-5 text-sm text-slate-500">Cargando historial…</p> : history.rows.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">Todavía no hay asistencias guardadas en esta sección.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {history.rows.map((day) => (
              <li key={day.date}>
                <button type="button" onClick={() => { onDateChange(day.date); setSearch(''); setView('daily'); }}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50">
                  <span className="text-sm font-bold text-slate-900">{formatDate(day.date)}</span>
                  <AttendanceCounts totals={day} />
                  <span className="text-xs font-bold text-indigo-700">Ver detalle →</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {history.totalPages > 1 && <nav aria-label="Paginación del historial" className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-xs font-semibold">
          <button type="button" disabled={history.page === 1} onClick={() => setPage(history.page - 1)} className="text-indigo-700 disabled:text-slate-400">Anterior</button>
          <span className="text-slate-600">Página {history.page} de {history.totalPages}</span>
          <button type="button" disabled={history.page === history.totalPages} onClick={() => setPage(history.page + 1)} className="text-indigo-700 disabled:text-slate-400">Siguiente</button>
        </nav>}
      </section>
    )}
  </>;
}
