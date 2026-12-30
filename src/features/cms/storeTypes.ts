import type { StatusFilter } from './publicationState';

export type BlogQueryInput = {
  includeDrafts: boolean;
  q?: string;
  status?: StatusFilter;
  category?: string;
  dateSort?: 'newest' | 'oldest';
  page?: number;
  pageSize?: number;
};

export type PortfolioQueryInput = {
  includeDrafts: boolean;
  q?: string;
  status?: StatusFilter;
  tag?: string;
  featured?: 'all' | 'featured' | 'standard';
  /** Without it: featured first, then the order set by hand, as on the website */
  dateSort?: 'newest' | 'oldest';
  page?: number;
  pageSize?: number;
};
