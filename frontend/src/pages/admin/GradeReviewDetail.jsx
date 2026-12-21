import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { decideGradeReview, getGradeReviewDetail } from '../../api/admin.api';
import useToast from '../../hooks/useToast';
import { getErrorMessage } from '../../utils/apiError';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormField, { inputClass } from '../../components/ui/FormField';
import Toast from '../../components/ui/Toast';

const STATUS_META = { in_review: { tone: 'warning', label: 'En revisión' }, official: { tone: 'success', label: 'Oficial' }, draft: { tone: 'neutral', label: 'Borrador' } };

function scoreClass(value) {
  if (value === null || value === undefined) return 'text-slate-400';
  return Number(value) < 70 ? 'font-bold text-red-600' : 'font-semibold text-slate-800';
}

export default function GradeReviewDetail({
  loadDetail = getGradeReviewDetail,
  saveDecision = decideGradeReview,
  queryPrefix = 'admin',
  portalName = 'Portal Administrativo',
  reviewsPath = '/admin/reviews',
  canReopen = true,
} = {}) {
  const { sectionId, subjectId, periodId } = useParams();
  const qc = useQueryClient();
  const { toast, showToast } = useToast();
  const [pendingAction, setPendingAction] = useState(null);
  const [comment, setComment] = useState('');

  const queryKey = [`${queryPrefix}-grade-review-detail`, sectionId, subjectId, periodId];
  const { data, isLoading, isError } = useQuery({ queryKey, queryFn: () => loadDetail(sectionId, subjectId, periodId) });

  const firstGrade = data?.[0];
  const counts = (data || []).reduce((result, grade) => {
    result[grade.status] = (result[grade.status] ?? 0) + 1;
    return result;
  }, {});
  const pendingCount = counts.in_review ?? 0;
  const openDecision = (action) => { setPendingAction(action); setComment(''); };
  const requiresComment = pendingAction === 'rejected' || pendingAction === 'reopened';

  const decideMutation = useMutation({
    mutationFn: (action) => saveDecision({ section_id: Number(sectionId), subject_id: Number(subjectId), period_id: Number(periodId), action, comment: comment.trim() || undefined }),
    onSuccess: async (_, action) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey }),
        qc.invalidateQueries({ queryKey: [`${queryPrefix}-grade-reviews`] }),
        qc.invalidateQueries({ queryKey: [`${queryPrefix}-dashboard`] }),
      ]);
      setPendingAction(null);
      setComment('');
      showToast({ approved: 'Calificaciones publicadas como oficiales.', rejected: 'Calificaciones devueltas al docente.', reopened: 'Calificaciones reabiertas.' }[action]);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <>
      <PageHeader
        breadcrumb={[portalName, { label: 'Aprobación de notas', to: reviewsPath }, 'Detalle']}
        title="Detalle de calificaciones"
        description={firstGrade && `${firstGrade.grade_name} · Sección ${firstGrade.section_name} · ${firstGrade.subject_name} · ${firstGrade.period_name}`}
        actions={<Link to={reviewsPath} className="text-sm font-bold text-indigo-700 hover:underline">Volver a revisión de notas</Link>}
      />
      {firstGrade && !isError && (
        <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-extrabold text-slate-900">
              {pendingCount ? 'Calificaciones listas para revisar' : counts.draft ? 'Esperando el envío del docente' : 'Calificaciones oficiales'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {pendingCount ? 'Aprueba las notas en revisión o devuélvelas con un comentario.'
                : counts.draft ? 'Las notas en borrador deben enviarse a revisión desde el portal docente.'
                : 'Las calificaciones aprobadas ya están disponibles en los reportes oficiales.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(STATUS_META).filter(([status]) => counts[status]).map(([status, meta]) => (
                <StatusBadge key={status} tone={meta.tone} label={`${counts[status]} · ${meta.label}`} />
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {pendingCount > 0 && <>
              <button type="button" onClick={() => openDecision('rejected')} className="rounded-lg border border-amber-200 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-50">Devolver al docente</button>
              <button type="button" onClick={() => openDecision('approved')} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Aprobar y publicar</button>
            </>}
            {canReopen && !pendingCount && counts.official > 0 && (
              <button type="button" onClick={() => openDecision('reopened')} className="rounded-lg border border-amber-200 px-4 py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-50">Reabrir oficiales</button>
            )}
          </div>
        </section>
      )}

      {isError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">No se pudo cargar el detalle de calificaciones. Intenta nuevamente.</p>}
      <DataTable
        loading={isLoading}
        rows={data}
        rowKey={(r) => r.id}
        emptyIcon="fact_check"
        emptyTitle="No hay calificaciones registradas para esta combinación."
        columns={[
          { key: 'student', label: 'Estudiante', render: (r) => <span className="font-bold text-slate-900">{r.name} {r.last_name}</span> },
          { key: 'enrollment_no', label: 'Matrícula', render: (r) => <span className="font-mono text-xs text-slate-500">{r.enrollment_no}</span> },
          { key: 'c1_score', label: 'C1', align: 'center', render: (r) => r.c1_score ?? '—' },
          { key: 'c2_score', label: 'C2', align: 'center', render: (r) => r.c2_score ?? '—' },
          { key: 'c3_score', label: 'C3', align: 'center', render: (r) => r.c3_score ?? '—' },
          { key: 'c4_score', label: 'C4', align: 'center', render: (r) => r.c4_score ?? '—' },
          { key: 'period_score', label: 'Nota del período', align: 'center', render: (r) => <span className={scoreClass(r.period_score)}>{r.period_score ?? '—'}</span> },
          { key: 'rp_score', label: 'Recuperación', align: 'center', render: (r) => <span className={scoreClass(r.rp_score)}>{r.rp_score ?? '—'}</span> },
          { key: 'status', label: 'Estado', align: 'center', render: (r) => <StatusBadge tone={STATUS_META[r.status]?.tone || 'neutral'} label={STATUS_META[r.status]?.label || r.status} /> },
        ]}
      />

      <ConfirmDialog
        open={!!pendingAction}
        onClose={() => { if (!decideMutation.isPending) setPendingAction(null); }}
        onConfirm={() => decideMutation.mutate(pendingAction)}
        loading={decideMutation.isPending}
        disableConfirm={requiresComment && !comment.trim()}
        tone={pendingAction === 'rejected' ? 'danger' : 'default'}
        title={pendingAction === 'approved' ? 'Aprobar calificaciones' : pendingAction === 'rejected' ? 'Devolver calificaciones al docente' : 'Reabrir calificaciones'}
        message={
          pendingAction === 'approved' ? `Las calificaciones en revisión (${pendingCount}) pasarán a estado oficial.`
          : pendingAction === 'rejected' ? `Las calificaciones en revisión (${pendingCount}) volverán a borrador para corregirse.`
          : 'Las calificaciones oficiales volverán a borrador.'
        }
        confirmLabel={pendingAction === 'approved' ? 'Aprobar y publicar' : pendingAction === 'rejected' ? 'Devolver' : 'Reabrir'}
      >
        {requiresComment && (
          <FormField htmlFor="review-comment" label={pendingAction === 'rejected' ? 'Indicaciones para el docente' : 'Comentario'} required>
            <textarea id="review-comment" rows={3} maxLength={2000} className={inputClass} value={comment} onChange={(e) => setComment(e.target.value)} />
          </FormField>
        )}
      </ConfirmDialog>

      <Toast toast={toast} />
    </>
  );
}
