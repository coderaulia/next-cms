/** Our other apps whose numbers the admin shows. Safe to load in the browser: no keys here. */
export const apps = [
  { id: 'studio', name: 'Studio', adminUrl: 'https://studio.vanaila.com/admin', keyName: 'STUDIO_SUMMARY_KEY' },
  { id: 'psikotest', name: 'Psikotest', adminUrl: 'https://psikotest.vanaila.com/admin', keyName: 'PSIKOTEST_SUMMARY_KEY' }
] as const;

export type App = (typeof apps)[number];
export type AppId = App['id'];

export const findApp = (id: string): App | undefined => apps.find((app) => app.id === id);

type Figure = { id: string; label: string; value: number };

export type AppSummary = {
  version: 1;
  app: AppId;
  generatedAt: string;
  stats: Array<Figure & { kind: 'count' }>;
  money: Array<Figure & { kind: 'idr' | 'count' }>;
  days: { label: string; points: Array<{ date: string; value: number }> };
  top: { label: string; rows: Array<{ label: string; value: number }> };
  attention: {
    total: number;
    items: Array<{ id: string; kind: 'payment' | 'bug'; title: string; detail: string; at: string; url?: string }>;
  };
};

export type AppResult =
  /** `stale`: the last try failed, so these are the numbers from `ageSeconds` ago. */
  | { status: 'ok'; data: AppSummary; ageSeconds: number; stale: boolean }
  | { status: 'not_connected' | 'wrong_key' | 'unavailable' };

export const formatFigure = (value: number, kind: 'count' | 'idr' = 'count') =>
  kind === 'idr' ? `Rp${value.toLocaleString('id-ID')}` : value.toLocaleString('en-US');

export function formatAge(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
}
