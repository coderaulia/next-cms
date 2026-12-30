'use client';

import Link from 'next/link';

import { apps, formatFigure, type App } from '@/features/apps/apps';

import { useAppSummary } from './useAppSummary';

const problems = {
  not_connected: 'Not connected yet.',
  wrong_key: 'The key does not match.',
  unavailable: 'Cannot be reached right now.'
};

function AppCard({ app }: { app: App }) {
  const { loaded } = useAppSummary(app.id);
  const result = loaded?.result;
  const data = result?.status === 'ok' ? result.data : null;
  const figures = data ? [...data.stats.slice(0, 2), ...data.money.slice(0, 1)] : [];
  const waiting = data?.attention.total ?? 0;

  return (
    <Link href={`/admin/apps/${app.id}`} className="admin-card admin-app-card">
      <div className="admin-inline-header" style={{ margin: 0 }}>
        <h2 style={{ margin: 0 }}>{app.name}</h2>
        {data ? (
          <span className={`admin-chip ${waiting > 0 ? 'admin-chip-warning' : 'admin-chip-success'}`}>
            {waiting > 0 ? `${waiting} to do` : 'Nothing waiting'}
          </span>
        ) : null}
      </div>
      {data ? (
        <dl>
          {figures.map((item) => (
            <div key={item.id}>
              <dt>{item.label}</dt>
              <dd>{formatFigure(item.value, item.kind)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <span className="admin-subtle" role="status">
          {result && result.status !== 'ok' ? problems[result.status] : 'Loading...'}
        </span>
      )}
    </Link>
  );
}

export function AppCards() {
  return (
    <section className="admin-app-cards" aria-label="Apps">
      {apps.map((app) => (
        <AppCard key={app.id} app={app} />
      ))}
    </section>
  );
}
