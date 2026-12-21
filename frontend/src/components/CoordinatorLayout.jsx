import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AppLayout from './AppLayout';
import useAuthStore from '../store/authStore';
import { getObservationNotificationCount } from '../api/coordinator.api';

const menuItems = [{ label: 'Supervisión académica', items: [
  { name: 'Reportes', icon: 'analytics', path: '/coordinador/reports' },
  { name: 'Inicio', icon: 'dashboard', path: '/coordinador/dashboard' },
  { name: 'Estudiantes', icon: 'school', path: '/coordinador/students' },
  { name: 'Catálogo académico', icon: 'account_tree', path: '/coordinador/catalog' },
  { name: 'Configuración institucional', icon: 'tune', path: '/coordinador/institutional' },
  { name: 'Asignaciones docentes', icon: 'assignment_ind', path: '/coordinador/assignments' },
  { name: 'Revisión de notas', icon: 'fact_check', path: '/coordinador/reviews' },
  { name: 'Asignación estudiantes', icon: 'group_add', path: '/coordinador/student-placements' },
  { name: 'Promoción escolar', icon: 'upgrade', path: '/coordinador/promotions' },
] }];

export default function CoordinatorLayout() {
  const { user } = useAuthStore();
  const { data } = useQuery({
    queryKey: ['coordinator-observation-notifications', user?.id, 'count'],
    queryFn: getObservationNotificationCount,
    enabled: !!user?.id,
    refetchInterval: 30_000,
  });
  const unread = data?.unread ?? 0;
  const notifications = (
    <Link to="/coordinador/notifications" aria-label={`Notificaciones de observaciones (${unread} sin leer)`}
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800">
      <span aria-hidden="true" className="material-symbols-outlined text-[22px]">notifications</span>
      {unread > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
        {unread > 99 ? '99+' : unread}
      </span>}
    </Link>
  );
  return <AppLayout portalName="Portal de Coordinación" roleLabel="Coordinador" user={user}
    menuItems={menuItems} headerNotifications={notifications} />;
}
