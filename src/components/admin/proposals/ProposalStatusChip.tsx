import { statusLabels } from '@/features/proposals/proposal';
import type { ProposalStatus } from '@/features/proposals/types';

const looks: Record<ProposalStatus, string> = { draft: 'muted', sent: 'warning', accepted: 'success', declined: 'danger' };

export const ProposalStatusChip = ({ status }: { status: ProposalStatus }) => (
  <span className={`admin-chip admin-chip-${looks[status]}`}>{statusLabels[status]}</span>
);
