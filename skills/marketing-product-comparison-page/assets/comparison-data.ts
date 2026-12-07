/**
 * Starting shape for code-built comparison pages: one entry per competitor, rendered by one page template.
 *
 * Every statement about a competitor comes from its own public pages, listed in `sources` and read on
 * `checkedOn`; re-check by `reviewBy`. "Not described" means their pages are silent, not that it can't be done.
 * Every statement about the product must match what ships today. Sources stay internal: the page shows only a
 * one-line dated disclaimer.
 */

/** The buyer's jobs, in the order the buyer meets them; the details table groups rows by these. */
export const JOBS = ['Win customers', 'Run the team', 'Deliver the work', 'Get paid'] as const;
export type Job = (typeof JOBS)[number];

/** `us` where the product does more for the buyer, `even` otherwise. Rows where the competitor leads are left out. */
export type Edge = 'us' | 'even';

export interface ComparisonRow {
  job: Job;
  /** The task, as the buyer would say it ("Assign clients within capacity"). */
  work: string;
  them: string;
  us: string;
  edge: Edge;
}

export interface Comparison {
  slug: string;
  /** The competitor, as its makers write it; used in titles ("Product vs …"). */
  name: string;
  /** For a group of tools: how headings refer to them mid-sentence ("separate tools") and as a column label. */
  plural?: { inSentence: string; label: string };
  /** The promise under the headline and the line on the /compare index: the wedge as an outcome. */
  summary: string;
  /** ISO date the sources were read. */
  checkedOn: string;
  /** ISO date by which every fact must be checked again. */
  reviewBy: string;
  /** 4–6 differentiators aimed at this competitor's gap, the wedge first; numbers where there are any. */
  reasons: { title: string; body: string }[];
  rows: ComparisonRow[];
  /** Scenarios where the product costs less (`us`) or about the same (`even`). */
  costs: { scenario: string; them: string; us: string; edge: Edge }[];
  /** Plan and billing assumed, what the competitor's figure leaves out, tax. */
  costNote: string;
  /** Substantiation for every claim about the competitor; not shown on the page. */
  sources: { label: string; url: string }[];
}

/** The product's side of rows shared by every page, so one capability is described one way everywhere. */
const us = {
  website: 'Describe the capability as it ships today',
} as const;

export const comparisons: Comparison[] = [
  {
    slug: 'competitor',
    name: 'Competitor',
    summary: 'The wedge as an outcome, naming the competitor’s limit.',
    checkedOn: '2026-01-01',
    reviewBy: '2026-04-01',
    reasons: [{ title: 'Outcome headline', body: 'What the buyer gets. The competitor’s specific gap, from their pages. A number.' }],
    rows: [{ job: 'Win customers', work: 'Present the whole team online', them: 'From their pages', us: us.website, edge: 'us' }],
    costs: [{ scenario: '6 seats', them: '$X/month (plan, billing)', us: '$Y/month', edge: 'us' }],
    costNote: 'Plan and billing assumed; what their figure excludes; prices exclude tax.',
    sources: [{ label: 'Competitor pricing', url: 'https://example.com/pricing' }],
  },
];

export function findComparison(slug: string): Comparison | undefined {
  return comparisons.find((comparison) => comparison.slug === slug);
}
