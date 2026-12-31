import { leadStatuses } from '@/features/cms/leads';
import type { ContactSubmission } from '@/features/cms/types';
import type { LeadDetails } from '@/features/privacy/store';
import { statusLabels } from '@/features/proposals/proposal';
import type { LeadProposal } from '@/features/proposals/store';
import type { Cell } from '@/lib/xlsx';

type ExportLead = ContactSubmission & { lead?: LeadDetails | null; proposals?: LeadProposal[] };

const columns: [title: string, width: number][] = [
  ['Date', 17], ['Name', 24], ['Company', 24], ['Email', 30], ['WhatsApp', 18], ['Service', 30], ['Message', 60],
  ['Status', 14], ['Last contacted', 17], ['Note', 40], ['Wants offers', 13], ['Came from', 50], ['Proposals', 30]
];
export const exportWidths = columns.map(([, width]) => width);

/** In the time of the person who exports, sortable as text. */
function when(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  const two = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())} ${two(date.getHours())}:${two(date.getMinutes())}`;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The same words as LeadNotes shows. */
function cameFrom(lead?: LeadDetails | null) {
  if (!lead) return '';
  const { source } = lead;
  if (!source) return 'Origin unknown (cookies not allowed)';
  const from = source.campaign || source.referrer || (source.click ? `an ad (${source.click})` : 'a direct visit');
  const country = source.country === 'ID' ? ', from Indonesia' : source.country ? ', from abroad' : '';
  return `${from}, first page ${source.firstPage}, then ${plural(source.pages, 'page')} in ${plural(source.visits, 'visit')}${country}`;
}

export function leadRows(leads: ExportLead[]): Cell[][] {
  return [
    columns.map(([title]) => title),
    ...leads.map((item) => [
      when(item.createdAt),
      item.name,
      item.company,
      item.email,
      item.phone ? `+${item.phone}` : '',
      item.serviceCategory || 'General Inquiry',
      item.projectOverview,
      leadStatuses[item.status],
      when(item.contactedAt),
      item.note,
      item.lead ? (item.lead.offers ? 'Yes' : 'No') : 'Not asked',
      cameFrom(item.lead),
      (item.proposals ?? []).map(({ refNo, status }) => `${refNo} (${statusLabels[status]})`).join(', ')
    ])
  ];
}
