import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/client';
import { getCoordinatorCatalog, getCoordinatorStudents, getCoordinatorTeachers, getCoordinatorReports } from '../../api/coordinator.api';
import PageHeader from '../../components/ui/PageHeader';
import PaginatedTable from '../../components/ui/PaginatedTable';
import CoordinatorCoursePicker from '../../components/CoordinatorCoursePicker';
import FilterBar from '../../components/ui/FilterBar';
import SearchInput from '../../components/ui/SearchInput';
import { selectClass } from '../../components/ui/FormField';
import { downloadCsv } from '../../utils/exportCsv';
import AttendanceReport from './AttendanceReport';

const titles = { students: 'Estudiantes', catalog: 'Catálogo académico', institutional: 'Configuración institucional', assignments: 'Asignaciones docentes', reports: 'Reportes', promotions: 'Promoción escolar', 'student-placements': 'Asignación estudiantes' };
const courseLabel = c => `${c.grade_name} · Sección ${c.name} · ${c.shift} · ${c.year_name}`;
const basic = [{ key: 'grade_name', label: 'Grado' }, { key: 'section_name', label: 'Sección' }, { key: 'shift', label: 'Tanda' }, { key: 'year_name', label: 'Año escolar' }];

export default function Management({ mode }) {
  const [search, setSearch] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [assignmentGrade, setAssignmentGrade] = useState('');
  const [tab, setTab] = useState('academic');
  const [period, setPeriod] = useState('');
  const [date, setDate] = useState('');
  const catalog = useQuery({ queryKey: ['coordinator-catalog'], queryFn: getCoordinatorCatalog });
  const listing = useQuery({ queryKey: ['coordinator-management', mode], queryFn: mode === 'students' ? getCoordinatorStudents : getCoordinatorTeachers, enabled: ['students', 'assignments'].includes(mode) });
  const report = useQuery({ queryKey: ['coordinator-reports', sectionId, period, date], queryFn: () => getCoordinatorReports(sectionId, { period_id: period || undefined, date: date || undefined }), enabled: mode === 'reports' && !!sectionId });
  const extra = useQuery({ queryKey: ['coordinator-management-extra', mode, sectionId], queryFn: () => api.get(mode === 'promotions' ? `/coordinador/promotions/${sectionId}` : '/coordinador/student-placements').then(r => r.data), enabled: mode === 'student-placements' || (mode === 'promotions' && !!sectionId) });
  const sections = catalog.data?.sections || [];
  const courseMode = ['students', 'catalog', 'reports'].includes(mode);
  const attendanceTab = mode === 'reports' && tab === 'attendance';
  const changeCourse = (id = '') => { setSectionId(String(id)); setSearch(''); setPeriod(''); setDate(''); };
  const error = catalog.isError || listing.isError || report.isError || extra.isError;
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let rows = [];
  let columns = [];
  if (mode === 'promotions') {
    rows = extra.data || [];
    columns = [{ key: 'student_name', label: 'Estudiante' }, { key: 'enrollment_no', label: 'Matrícula' }, { key: 'subject_count', label: 'Materias evaluadas' }, { key: 'missing_subject_count', label: 'Materias pendientes' }, { key: 'eligible', label: 'Elegibilidad', render: r => r.eligible ? 'Elegible' : 'No elegible' }, { key: 'promotion_block_reason', label: 'Estado del proceso' }];
  } else if (mode === 'student-placements') {
    rows = extra.data || [];
    columns = [{ key: 'name', label: 'Estudiante', render: r => `${r.last_name}, ${r.name}` }, { key: 'enrollment_no', label: 'Matrícula' }, { key: 'grade_name', label: 'Grado de procedencia' }, { key: 'section_name', label: 'Sección de procedencia' }];
  }
  if (mode === 'students') {
    rows = (listing.data || []).filter(r => !sectionId || String(r.section_id) === sectionId);
    columns = [{ key: 'enrollment_no', label: 'Matrícula' }, { key: 'name', label: 'Estudiante', render: r => `${r.last_name}, ${r.name}` }, ...basic,
      { key: 'active', label: 'Estado', render: r => r.active ? 'Activo' : 'Inactivo' },
      { key: 'actions', label: 'Seguimiento', render: r =>
        r.active ? <Link to={`/coordinador/sections/${r.section_id}`} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
          <span aria-hidden="true" className="material-symbols-outlined block shrink-0 text-[18px] leading-none">monitoring</span>Seguimiento
        </Link> : '—' }];
  } else if (mode === 'assignments') {
    rows = listing.data || [];
    columns = [{ key: 'teacher_name', label: 'Docente' }, { key: 'subject_name', label: 'Materia' }, ...basic.slice(1), { key: 'active', label: 'Estado', render: r => r.active ? 'Activa' : 'Inactiva' }];
  } else if (mode === 'catalog') {
    rows = (catalog.data?.subjects || []).filter(c => String(c.section_id) === sectionId);
    columns = [{ key: 'name', label: 'Materia' }, { key: 'active', label: 'Estado', render: r => r.active ? 'Activa' : 'Inactiva' }];
  } else if (mode === 'institutional') {
    rows = (catalog.data?.periods || []).map(p => ({ ...p, year: sections.find(s => s.academic_year_id === p.academic_year_id)?.year_name }));
    columns = [{ key: 'year', label: 'Año escolar' }, { key: 'name', label: 'Período' }, { key: 'start_date', label: 'Inicio' }, { key: 'end_date', label: 'Fin' }, { key: 'status', label: 'Estado', render: r => ({ open: 'Abierto', closed: 'Cerrado' }[r.status] || r.status) }];
  } else if (mode === 'reports' && sectionId && !attendanceTab) {
    rows = report.data?.grades || [];
    columns = [{ key: 'enrollment_no', label: 'Matrícula' }, { key: 'name', label: 'Estudiante', render: r => `${r.last_name}, ${r.name}` }, { key: 'subject', label: 'Materia', render: r => r.subject || 'Sin materia (histórico)' },
      { key: 'period', label: 'Período' }, { key: 'period_score', label: 'Nota período', render: r => r.period_score ?? '—' }, { key: 'rp_score', label: 'RP', render: r => r.rp_score ?? '—' }];
  }
  const assignmentGrades = new Map();
  if (mode === 'assignments') {
    rows.forEach(row => assignmentGrades.set(String(row.grade_id), row.grade_name));
  }
  rows = rows.filter(r => normalize(Object.values(r).join(' ')).includes(normalize(search))
    && (mode !== 'assignments' || !assignmentGrade || assignmentGrade === String(r.grade_id)));
  const assignmentGroups = new Map();
  if (mode === 'assignments') {
    rows.forEach(row => {
      const key = String(row.grade_id);
      if (!assignmentGroups.has(key)) assignmentGroups.set(key, []);
      assignmentGroups.get(key).push(row);
    });
  }
  return <>
    <PageHeader breadcrumb={['Portal de Coordinación', titles[mode]]} title={titles[mode]} description="Únicamente información de tus grados y secciones asignados." />
    {['promotions', 'student-placements'].includes(mode) && <p className="mb-4 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">Consulta de seguimiento. Las decisiones de promoción y la colocación siguen en el administrador en esta primera etapa; no se muestran estudiantes sin procedencia asignada.</p>}
    {['catalog', 'institutional', 'assignments'].includes(mode) && <p className="mb-4 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">Consulta de tu ámbito. Los cambios globales y la administración de asignaciones permanecen a cargo del administrador.</p>}
    {error ? <p role="alert" className="text-red-600">No se pudieron cargar los datos. <button onClick={() => { catalog.refetch(); if (['students', 'assignments'].includes(mode)) listing.refetch(); if (sectionId && mode === 'reports') report.refetch(); if (mode === 'student-placements' || (mode === 'promotions' && sectionId)) extra.refetch(); }}>Reintentar</button></p> : <>
      {courseMode && !sectionId ? <CoordinatorCoursePicker sections={sections} subjects={catalog.data?.subjects} students={listing.data} loading={catalog.isLoading || listing.isLoading} mode={mode} onOpen={s => changeCourse(s.id)} /> : <>
        {courseMode && <><button className="mb-4 inline-flex items-center gap-2 font-bold text-indigo-600" onClick={() => changeCourse()}><span aria-hidden="true" className="material-symbols-outlined block leading-none">arrow_back</span>Volver a los cursos</button><h2 className="mb-4 font-extrabold">{sections.find(s => String(s.id) === sectionId) ? courseLabel(sections.find(s => String(s.id) === sectionId)) : 'Cargando curso…'}</h2></>}
        {mode === 'reports' && <><div role="group" aria-label="Tipo de reporte" className="mb-4 flex gap-3">{[['academic', 'Académico'], ['attendance', 'Asistencia']].map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => { setTab(key); setSearch(''); }} className={`rounded-lg px-4 py-2 text-sm font-bold ${tab === key ? 'bg-slate-950 text-white' : 'bg-white text-slate-600'}`}>{label}</button>)}</div>{!attendanceTab && <p className="mb-4 text-xs text-slate-500">Calificaciones oficiales. Sin registro no significa cero ni ausencia.</p>}</>}
        {attendanceTab ? <AttendanceReport key={sectionId} report={report} date={date} onDateChange={setDate} /> : <>
        <FilterBar><SearchInput value={search} onChange={setSearch}
          placeholder={mode === 'assignments' ? 'Buscar docente, materia o sección…' : 'Buscar…'}
          className={mode === 'assignments' ? 'min-w-52 flex-1' : undefined} />
          {mode === 'assignments' && <select aria-label="Filtrar por grado" className={`${selectClass} sm:max-w-64`} value={assignmentGrade} onChange={e => setAssignmentGrade(e.target.value)}>
            <option value="">Todos los grados</option>
            {[...assignmentGrades].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>}
          {mode === 'promotions' && <select aria-label="Curso" className={selectClass} value={sectionId} onChange={e => setSectionId(e.target.value)}><option value="">Seleccionar curso</option>{sections.map(s => <option key={s.id} value={s.id}>{courseLabel(s)}</option>)}</select>}
          {mode === 'reports' && <select aria-label="Período" className={selectClass} value={period} onChange={e => setPeriod(e.target.value)}><option value="">Todos los períodos</option>{report.data?.periods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}
        </FilterBar>
        {mode === 'reports' && <button disabled={!rows.length} onClick={() => downloadCsv(`reporte-coordinador-${tab}`, [columns.map(c => c.label), ...rows.map(r => columns.map(c => c.render ? c.render(r) : r[c.key]))])} className="mb-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-40">Exportar CSV</button>}
        {mode === 'assignments' && assignmentGroups.size > 0 ? (
          <div className="space-y-6">
            {[...assignmentGroups].map(([gradeId, assignments]) => (
              <section key={gradeId} aria-labelledby={`assignment-grade-${gradeId}`}>
                <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 id={`assignment-grade-${gradeId}`} className="font-extrabold text-slate-900">{assignmentGrades.get(gradeId)}</h2>
                  <span className="text-xs font-semibold text-slate-600">{assignments.length} {assignments.length === 1 ? 'asignación' : 'asignaciones'}</span>
                </header>
                <PaginatedTable rows={assignments} columns={columns} resetKey={`${search}:${assignmentGrade}`} />
              </section>
            ))}
          </div>
        ) : <PaginatedTable rows={rows} resetKey={`${mode}:${sectionId}:${search}:${period}:${date}:${tab}`} rowKey={r => r.id ?? r.enrollment_id} columns={columns} loading={catalog.isLoading || listing.isLoading || report.isLoading || extra.isLoading} emptyTitle="No hay registros en tu ámbito para esta selección." />}
        </>}
      </>}
    </>}
  </>;
}
