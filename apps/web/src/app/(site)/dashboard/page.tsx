import type { Metadata } from 'next';
import type { AdminTab } from '@/features/admin/presentation/components/AdminDashboardView';
import { DashboardPage } from '@/features/dashboard/presentation/pages/DashboardPage';

export const metadata: Metadata = {
  title: 'Mi panel | Mi Alberdi',
};

const VALID_TABS: ReadonlySet<string> = new Set([
  'pendientes',
  'activos',
  'usuarios',
  'reportes',
  'mis-negocios',
]);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = tab && VALID_TABS.has(tab) ? (tab as AdminTab) : undefined;
  return <DashboardPage initialTab={initialTab} />;
}
