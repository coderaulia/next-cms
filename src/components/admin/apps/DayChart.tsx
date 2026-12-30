'use client';

import { useState } from 'react';

import { formatFigure, type AppSummary } from '@/features/apps/apps';

const day = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** One bar per day. Tab reaches the chart once, the arrow keys move between days. */
export function DayChart({ label, points }: AppSummary['days']) {
  const [shown, setShown] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(points.length - 1);
  const max = Math.max(...points.map((point) => point.value), 1);
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const current = shown === null ? null : points[shown];

  const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    const next = tabStop + step;
    if (!step || next < 0 || next >= points.length) return;
    event.preventDefault();
    (event.currentTarget.children[next] as HTMLElement).focus();
  };

  return (
    <section className="admin-card">
      <h2 style={{ margin: 0 }}>{label}</h2>
      <p className="admin-subtle" style={{ margin: '4px 0 14px', fontSize: '0.85rem' }} aria-live="polite">
        {current
          ? `${day(current.date)}: ${formatFigure(current.value)}`
          : `Last 30 days: ${formatFigure(total)}. Highest day: ${formatFigure(total ? max : 0)}.`}
      </p>
      <div className="admin-app-chart" role="group" aria-label={`${label}, last 30 days`} onKeyDown={move}>
        {points.map((point, index) => (
          <button
            key={point.date}
            type="button"
            tabIndex={index === tabStop ? 0 : -1}
            aria-label={`${day(point.date)}: ${formatFigure(point.value)}`}
            onMouseEnter={() => setShown(index)}
            onMouseLeave={() => setShown(null)}
            onFocus={() => {
              setShown(index);
              setTabStop(index);
            }}
            onBlur={() => setShown(null)}
          >
            <span style={{ height: point.value ? `max(3px, ${(point.value / max) * 100}%)` : 0 }} />
          </button>
        ))}
      </div>
      <div className="admin-app-axis" aria-hidden="true">
        <span>{day(points[0].date)}</span>
        <span>{day(points[Math.floor(points.length / 2)].date)}</span>
        <span>{day(points[points.length - 1].date)}</span>
      </div>
      <details className="admin-app-table">
        <summary>Show as a table</summary>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>{label}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr key={point.date}>
                  <td>{day(point.date)}</td>
                  <td data-label="Count">{formatFigure(point.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
