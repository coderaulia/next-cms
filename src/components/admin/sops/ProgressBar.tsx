export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 min-w-[140px]">
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
        <div className={`h-full rounded-full ${done === total ? 'bg-emerald-600' : 'bg-blue-600'}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="text-xs font-medium text-slate-700 whitespace-nowrap">{done} / {total}</span>
    </div>
  );
}
