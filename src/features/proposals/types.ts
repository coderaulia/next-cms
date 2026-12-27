import type { ServiceDetailPageId } from '@/features/cms/types';

export type ProposalLocale = 'id' | 'en';
export type ProposalStatus = 'draft' | 'sent' | 'accepted' | 'declined';
export type Currency = 'IDR' | 'USD';

/** What the client reads. Texts are markdown: "- " and "1. " for lists, "> " for a quote, ** for bold. */
export type ProposalData = {
  title: string;
  clientName: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  understanding: string;
  approach: string;
  deliverables: string;
  timeline: string;
  about: string;
  /** In whole rupiah or dollars. 0 = not decided yet. */
  price: number;
  currency: Currency;
  /** The price is for each month, paid before the month starts. */
  monthly: boolean;
  /** Percentages of the payments, 100 together. */
  split: number[];
  revisions: number;
  fixDays: number;
  validDays: number;
  /** Shown under the payment terms. */
  extra: string;
};

export type Proposal = {
  id: string;
  refNo: string;
  leadId: string | null;
  service: ServiceDetailPageId;
  plan: string;
  locale: ProposalLocale;
  status: ProposalStatus;
  data: ProposalData;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProposalRules = {
  split: number[];
  /** For a price from `largeIdr` or `largeUsd` */
  largeSplit: number[];
  largeIdr: number;
  largeUsd: number;
  revisions: number;
  fixDays: number;
  validDays: number;
};

/** The fixed words of one service. {client} and {plan} are filled in; "[…]" has to be replaced before sending. */
export type ProposalText = {
  title: string;
  summary: string;
  /** One per line */
  excluded: string;
  /** One per line */
  needs: string;
  timeline: string;
};

export type ProposalSettings = {
  rules: ProposalRules;
  about: Record<ProposalLocale, string>;
  templates: Record<ServiceDetailPageId, Record<ProposalLocale, ProposalText>>;
};

/** A plan from the CMS, as the form for a new proposal shows it. */
export type PlanOption = {
  id: string;
  name: string;
  /** As on the website; empty for a custom quote. */
  priceText: string;
};
export type ServiceOption = { id: ServiceDetailPageId; label: string; plans: Record<ProposalLocale, PlanOption[]> };
