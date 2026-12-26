import type { LeadDetails } from '@/features/privacy/store';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Whether this person wants offers, and how they found us. The second is only known when they allowed it. */
export function LeadNotes({ lead }: { lead?: LeadDetails | null }) {
  // From before we asked, so there is no permission to send offers either.
  if (!lead) return <div className="admin-subtle text-xs"><strong>Not asked about offers</strong></div>;
  const { source } = lead;
  const from = source?.campaign || source?.referrer || (source?.click ? `an ad (${source.click})` : 'a direct visit');
  return (
    <div className="admin-subtle text-xs" style={{ lineHeight: 1.5 }}>
      <div><strong>{lead.offers ? 'Wants news and offers' : 'No offers: only write about their own request'}</strong></div>
      {source ? (
        <div style={{ overflowWrap: 'anywhere' }}>
          Came from {from}, first page {source.firstPage}, then {plural(source.pages, 'page')} in {plural(source.visits, 'visit')}
          {source.country === 'ID' ? ', from Indonesia' : source.country ? ', from abroad' : ''}
        </div>
      ) : (
        <div>Origin unknown (cookies not allowed)</div>
      )}
    </div>
  );
}
