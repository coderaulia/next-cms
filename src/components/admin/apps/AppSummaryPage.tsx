'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';

import { AdminShell } from '@/components/AdminShell';
import { AdminLoading } from '@/components/admin/AdminLoading';
import { findApp, formatAge, formatFigure, type App, type AppId, type AppSummary } from '@/features/apps/apps';

import { DayChart } from './DayChart';
import { useAppSummary, type Loaded } from './useAppSummary';

const when = (value: string) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  });

function Figures({ title, items }: { title: string; items: AppSummary['stats'] | AppSummary['money'] }) {
  if (!items.length) return null;
  return (
    <section aria-label={title}>
      <h2 style={{ margin: '0 0 10px' }}>{title}</h2>
      <div className={`admin-app-tiles ${items.some((item) => item.kind === 'idr') ? 'admin-app-tiles-wide' : ''}`}>
        {items.map((item) => (
          <article key={item.id} className="admin-card">
            <p className="admin-kpi-label">{item.label}</p>
            <p className="admin-app-value">{formatFigure(item.value, item.kind)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Attention({ app, attention }: { app: App; attention: AppSummary['attention'] }) {
  return (
    <section className="admin-card">
      <div className="admin-inline-header">
        <h2 style={{ margin: 0 }}>Needs attention</h2>
        {attention.total > 0 ? <span className="admin-chip admin-chip-warning">{attention.total}</span> : null}
      </div>
      {attention.total === 0 ? (
        <p className="admin-subtle" style={{ margin: 0 }}>
          Nothing is waiting for you. Enjoy your day.
        </p>
      ) : (
        <>
          <ul className="admin-plain-list">
            {attention.items.map((item) => (
              <li key={item.id}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <span className={`admin-chip ${item.kind === 'bug' ? 'admin-chip-danger' : 'admin-chip-warning'}`}>
                    {item.kind === 'bug' ? 'Bug' : 'Payment'}
                  </span>
                  <strong style={{ overflowWrap: 'anywhere' }}>{item.title}</strong>
                </div>
                <span className="admin-subtle" style={{ fontSize: '0.82rem', overflowWrap: 'anywhere' }}>
                  {item.detail ? `${item.detail} · ` : ''}
                  {when(item.at)}
                </span>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-link-btn"
                    style={{ justifySelf: 'start', marginTop: 4 }}
                  >
                    Open in {app.name}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
          {attention.total > attention.items.length ? (
            <p className="admin-subtle" style={{ margin: '10px 0 0', fontSize: '0.82rem' }}>
              Showing the oldest {attention.items.length} of {attention.total}. See the rest in {app.name}.
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}

function Top({ top }: { top: AppSummary['top'] }) {
  return (
    <section className="admin-card">
      <h2>{top.label}</h2>
      {top.rows.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {top.rows.map((row) => (
                <tr key={row.label}>
                  <td style={{ overflowWrap: 'anywhere' }}>{row.label}</td>
                  <td data-label="Count">{formatFigure(row.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="admin-subtle" style={{ margin: 0 }}>
          Nothing to show for this period yet.
        </p>
      )}
    </section>
  );
}

function Problem({ app, status }: { app: App; status: 'not_connected' | 'wrong_key' | 'unavailable' }) {
  const text = {
    not_connected: {
      title: `${app.name} is not connected yet`,
      body: (
        <>
          Set <code>{app.keyName}</code> in the environment variables of this website, and the same value as{' '}
          <code>VANAILA_SUMMARY_KEY</code> in the {app.name} Worker. Use 32 characters or more, then deploy again.
        </>
      )
    },
    wrong_key: {
      title: `${app.name} did not accept the key`,
      body: (
        <>
          <code>{app.keyName}</code> on this website and <code>VANAILA_SUMMARY_KEY</code> in the {app.name} Worker must
          be the same value.
        </>
      )
    },
    unavailable: {
      title: `${app.name} cannot be reached right now`,
      body: <>No numbers came back. Wait a moment, then press Refresh.</>
    }
  }[status];

  return (
    <section className="admin-card" role="status">
      <h2>{text.title}</h2>
      <p style={{ margin: 0, overflowWrap: 'anywhere' }}>{text.body}</p>
    </section>
  );
}

function Panel({ app, loaded }: { app: App; loaded: Loaded }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const { result } = loaded;
  if (result.status !== 'ok') return <Problem app={app} status={result.status} />;

  const { data } = result;
  const age = formatAge(result.ageSeconds + Math.max(0, now - loaded.receivedAt) / 1000);

  return (
    <>
      {result.stale ? (
        <p className="admin-card" role="status" style={{ margin: 0, background: '#fff5e3', color: '#7a4f06' }}>
          {app.name} did not answer the last time. These are its numbers from{' '}
          {age === 'just now' ? 'less than a minute ago' : age}.
        </p>
      ) : (
        <p className="admin-subtle" style={{ margin: 0, fontSize: '0.85rem' }}>
          Updated {age}
        </p>
      )}
      <Figures title="Numbers" items={data.stats} />
      <Figures title="Money" items={data.money} />
      <DayChart {...data.days} />
      <div className="admin-grid-2" style={{ alignItems: 'start' }}>
        <Attention app={app} attention={data.attention} />
        <Top top={data.top} />
      </div>
    </>
  );
}

function Summary({ app }: { app: App }) {
  const { loaded, loading, refresh } = useAppSummary(app.id);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className="v2-btn v2-btn-secondary"
          onClick={refresh}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <RefreshCw size={15} />
          <span>{loading ? 'Loading...' : 'Refresh'}</span>
        </button>
        <a
          href={app.adminUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="v2-btn v2-btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <ExternalLink size={15} />
          <span>Open {app.name} admin</span>
        </a>
      </div>
      {loaded ? <Panel app={app} loaded={loaded} /> : <AdminLoading label={`Loading ${app.name}...`} />}
    </div>
  );
}

export function AppSummaryPage({ id }: { id: AppId }) {
  const app = findApp(id)!;

  return (
    <AdminShell title={app.name} description={`Numbers from the ${app.name} app. Read only.`}>
      {(user) =>
        user.permissions.includes('apps:view') ? (
          <Summary app={app} />
        ) : (
          <section className="admin-card">
            <p style={{ margin: 0 }}>You do not have access to this page.</p>
          </section>
        )
      }
    </AdminShell>
  );
}
