import type { Metadata } from 'next';
import { ADMIN_TABS, type AdminTab } from '@/features/admin/domain/services/admin-tabs';
import { DashboardPage } from '@/features/dashboard/presentation/pages/DashboardPage';

export const metadata: Metadata = {
  title: 'Mi panel | Mi Alberdi',
};



export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = tab && ADMIN_TABS.has(tab) ? (tab as AdminTab) : undefined;
  return <DashboardPage initialTab={initialTab} />;
}
