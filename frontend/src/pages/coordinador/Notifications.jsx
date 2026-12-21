import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getObservationNotification, getObservationNotifications, markObservationNotificationRead } from '../../api/coordinator.api';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import StatusBadge from '../../components/ui/StatusBadge';
import useAuthStore from '../../store/authStore';
import { getErrorMessage } from '../../utils/apiError';

const typeLabels = { academic: 'Académica', disciplinary: 'Disciplinaria', incident: 'Incidencia' };
const formatDate = new Intl.DateTimeFormat('es-DO', { dateStyle: 'long', timeZone: 'UTC' });
const sectionLabel = (row) => `${row.grade_name} · Sección ${row.section_name}`;
const studentName = (row) => `${row.name} ${row.last_name}`;
const inboxPath = '/coordinador/notifications';

export default function Notifications() {
  const { observationId } = useParams();
  const userId = useAuthStore((state) => state.user?.id);
  const queryKey = ['coordinator-observation-notifications', userId];

  return observationId
    ? <ObservationDetail key={observationId} id={observationId} queryKey={queryKey} />
    : <ObservationInbox queryKey={queryKey} />;
}

function ObservationInbox({ queryKey }) {
  const [unread, setUnread] = useState(false);
  const [page, setPage] = useState(1);
  const inbox = useQuery({
    queryKey: [...queryKey, 'list', unread, page],
    queryFn: () => getObservationNotifications({ unread: Number(unread), page }),
    refetchInterval: 30_000,
  });
  const rows = inbox.data?.data ?? [];

  return <>
    <PageHeader breadcrumb={['Portal de Coordinación', 'Notificaciones']} title="Notificaciones"
      description="Consulta las observaciones registradas por docentes en tus secciones." />
    <div role="group" aria-label="Filtrar notificaciones" className="mb-4 inline-flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
      {[false, true].map((value) => (
        <button key={String(value)} type="button" aria-pressed={unread === value} onClick={() => { setUnread(value); setPage(1); }}
          className={`rounded-md px-4 py-2 text-sm font-bold ${unread === value ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
          {value ? 'Sin leer' : 'Todas'}
        </button>
      ))}
    </div>
    {inbox.isLoading ? <p role="status" className="text-sm text-slate-600">Cargando observaciones…</p> : inbox.isError ? (
      <p role="alert" className="text-sm text-red-700">No se pudieron cargar las notificaciones. <button type="button" className="underline" onClick={() => inbox.refetch()}>Reintentar</button></p>
    ) : rows.length === 0 ? (
      <EmptyState icon="notifications" title={unread ? 'Estás al día con las observaciones' : 'Todavía no hay observaciones en tus secciones'} />
    ) : (
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {rows.map((row) => (
          <li key={row.id}>
            <Link to={`${inboxPath}/${row.id}`}
              className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-indigo-50 ${row.read_at ? '' : 'bg-indigo-50/40'}`}>
              <div>
                <p className="font-bold text-slate-900">{studentName(row)}</p>
                <p className="mt-1 text-sm text-slate-600">{sectionLabel(row)}{row.subject_name ? ` · ${row.subject_name}` : ''}</p>
                <p className="mt-1 text-xs text-slate-600">{formatDate.format(new Date(row.date))}{row.teacher_name ? ` · ${row.teacher_name}` : ''}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="neutral" label={typeLabels[row.type] ?? row.type} />
                {!row.read_at && <StatusBadge tone="warning" label="Sin leer" />}
                <span aria-hidden="true" className="material-symbols-outlined text-indigo-600">chevron_right</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    )}
    {!inbox.isLoading && !inbox.isError && (page > 1 || inbox.data?.next_page_url) && (
      <nav aria-label="Paginación de notificaciones" className="mt-4 flex items-center justify-between gap-3 text-sm font-semibold">
        <button type="button" className="text-indigo-700 disabled:text-slate-400" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
        <span className="text-slate-600">Página {page}</span>
        <button type="button" className="text-indigo-700 disabled:text-slate-400" disabled={!inbox.data?.next_page_url} onClick={() => setPage(page + 1)}>Siguiente</button>
      </nav>
    )}
  </>;
}

function ObservationDetail({ id, queryKey }) {
  const client = useQueryClient();
  const detail = useQuery({
    queryKey: [...queryKey, 'detail', id],
    queryFn: () => getObservationNotification(id),
  });
  const markRead = useMutation({
    mutationFn: () => markObservationNotificationRead(id),
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
  const row = detail.data;

  return <>
    <PageHeader breadcrumb={['Portal de Coordinación', { label: 'Notificaciones', to: inboxPath }, 'Observación']}
      title={row ? studentName(row) : 'Observación docente'}
      description={row && `${sectionLabel(row)} · ${row.academic_year_name}`}
      actions={<Link to={inboxPath} className="text-sm font-bold text-indigo-700 hover:underline">Volver a notificaciones</Link>} />
    {detail.isLoading ? <p role="status" className="text-sm text-slate-600">Cargando observación…</p> : detail.isError ? (
      <p role="alert" className="text-sm text-red-700">La observación ya no está disponible o está fuera de tus secciones.</p>
    ) : (
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-extrabold text-slate-900">Observación {typeLabels[row.type]?.toLowerCase() ?? ''}</h2>
            <p className="mt-1 text-sm text-slate-600">
              {[formatDate.format(new Date(row.date)), row.teacher_name, row.subject_name, row.period_name].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-1 text-xs text-slate-500">Matrícula {row.enrollment_no}</p>
          </div>
          {row.read_at ? <StatusBadge tone="success" label="Leída" /> : (
            <button type="button" disabled={markRead.isPending} onClick={() => markRead.mutate()}
              className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-50">
              {markRead.isPending ? 'Guardando…' : 'Marcar como leída'}
            </button>
          )}
        </header>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{row.description}</p>
        {markRead.isError && <p role="alert" className="mt-4 text-sm text-red-700">{getErrorMessage(markRead.error)}</p>}
      </article>
    )}
  </>;
}
