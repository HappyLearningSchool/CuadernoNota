import React, { useState } from 'react';
import LevelWorkspace from '../../components/admin/LevelWorkspace';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getGradeReviews } from '../../api/admin.api';
import PageHeader from '../../components/ui/PageHeader';
import FilterBar from '../../components/ui/FilterBar';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';

const STATUS_OPTIONS = [
  { value: 'in_review', label: 'En revisión', tone: 'warning' },
  { value: 'official', label: 'Oficiales', tone: 'success' },
  { value: 'draft', label: 'Borrador', tone: 'neutral' },
];

export default function GradeReviews({
  loadReviews = getGradeReviews,
  queryPrefix = 'admin',
  portalName = 'Portal Administrativo',
  reviewsPath = '/admin/reviews',
  canReopen = true,
} = {}) {
  const [status, setStatus] = useState('in_review');

  const { data, isLoading, isError } = useQuery({ queryKey: [`${queryPrefix}-grade-reviews`, status], queryFn: () => loadReviews({ status }) });
  const currentStatus = STATUS_OPTIONS.find((option) => option.value === status);
  const statusHint = {
    in_review: 'Abre un grupo para aprobar sus calificaciones o devolverlas al docente con un comentario.',
    draft: 'El docente debe enviar las calificaciones a revisión antes de que puedas tomar una decisión.',
    official: 'Consulta las calificaciones que ya fueron aprobadas.',
  }[status];

  return (
    <>
      <PageHeader
        breadcrumb={[portalName, 'Aprobación de notas']}
        title="Aprobación de calificaciones"
        description={canReopen ? 'Revisa, aprueba, rechaza o reabre calificaciones por sección, materia y período.' : 'Consulta, aprueba o devuelve calificaciones con comentarios por sección, materia y período.'}
      />

      <FilterBar>
        <div role="group" aria-label="Estado de las calificaciones" className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((option) => (
            <button key={option.value} type="button" aria-pressed={status === option.value}
              onClick={() => setStatus(option.value)}
              className={`rounded-lg px-4 py-2 text-sm font-bold ${status === option.value ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-600">{statusHint}</p>
      </FilterBar>

      {isError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">No se pudieron cargar las calificaciones. Intenta nuevamente.</p>}
      <LevelWorkspace items={data} enabled={queryPrefix === 'admin'} loading={isLoading} unit="grupos de calificaciones">
      {levelRows => <DataTable
        loading={isLoading}
        rows={levelRows}
        rowKey={(row) => `${row.section_id}-${row.subject_id}-${row.period_id}`}
        emptyIcon="fact_check"
        emptyTitle="No hay calificaciones en este estado."
        emptyDescription={status === 'in_review' ? 'Los grupos aparecerán aquí cuando el docente los envíe a revisión.' : undefined}
        columns={[
          { key: 'grade_name', label: 'Grado' },
          { key: 'section_name', label: 'Sección' },
          { key: 'subject_name', label: 'Materia' },
          { key: 'period_name', label: 'Período' },
          { key: 'student_count', label: 'Estudiantes', align: 'center' },
          { key: 'average', label: 'Promedio', align: 'center', render: (r) => r.average != null ? Number(r.average).toFixed(1) : '—' },
          { key: 'status', label: 'Estado', align: 'center', render: () => <StatusBadge tone={currentStatus.tone} label={currentStatus.label} /> },
          { key: 'detail', label: 'Acción', align: 'right', render: (row) => (
            <Link to={`${reviewsPath}/${row.section_id}/${row.subject_id}/${row.period_id}`}
              className="inline-flex whitespace-nowrap rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
              {status === 'in_review' ? 'Revisar notas' : 'Ver detalle'}
            </Link>
          ) },
        ]}
      />}
      </LevelWorkspace>
    </>
  );
}
