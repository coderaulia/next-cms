import { notFound } from 'next/navigation';

import { AppSummaryPage } from '@/components/admin/apps/AppSummaryPage';
import { findApp } from '@/features/apps/apps';

export default async function AdminAppPage({ params }: { params: Promise<{ app: string }> }) {
  const app = findApp((await params).app);
  if (!app) notFound();
  return <AppSummaryPage key={app.id} id={app.id} />;
}
