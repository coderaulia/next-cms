import type { LegalSection } from '@/components/pages/LegalPageLayout';

export type LegalFacts = {
  companyName: string;
  email: string;
  address: string;
  /** True when Google's tag is on: the texts change with it. */
  google: boolean;
  /** True when the Meta Pixel is on. */
  meta: boolean;
};

export type LegalCopy = {
  seo: { title: string; description: string };
  title: string;
  subtitle: (companyName: string) => string;
  sections: (facts: LegalFacts) => LegalSection[];
};
