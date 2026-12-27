import { serviceDetailPageIds } from '@/features/cms/servicePages';
import type { ServiceDetailPageId } from '@/features/cms/types';
import { isObject } from '@/lib/utils';

export type Repeat = '' | 'weekly' | 'monthly';

/** How we do one kind of work. The words are only in the database, because this repository is public. */
export type Sop = {
  id: string;
  title: string;
  summary: string;
  /** Only for this service. Null = for all of them. */
  service: ServiceDetailPageId | null;
  /** Part of the project checklist that starts when a lead is won. */
  onWin: boolean;
  repeat: Repeat;
  position: number;
  /** "# Part", "- Step" and, indented under a step, how to do it. */
  text: string;
};

export type ChecklistPart = Pick<Sop, 'title' | 'text'> & { sopId: string };
export type Tick = { by: string; at: string };

/** One time that we follow one or more SOPs. It keeps the text it started with, so changing an SOP never moves its ticks. */
export type Checklist = {
  id: string;
  title: string;
  leadId: string | null;
  proposalId: string | null;
  parts: ChecklistPart[];
  /** By step: "0.3" is the fourth step of the first part. */
  done: Record<string, Tick>;
  note: string;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Step = { title: string; detail: string };
export type StepGroup = { title: string; steps: Step[] };

/** Lines before the first step have nowhere to go, so `sopProblem` refuses them. */
export function readSteps(text: string): StepGroup[] {
  const groups: StepGroup[] = [];
  for (const line of text.replace(/\r/g, '').split('\n')) {
    const heading = /^#+\s+(.+)/.exec(line);
    const step = /^[-*]\s+(.+)/.exec(line);
    if (heading) groups.push({ title: heading[1].trim(), steps: [] });
    else if (step) {
      if (!groups.length) groups.push({ title: '', steps: [] });
      groups.at(-1)!.steps.push({ title: step[1].trim(), detail: '' });
    } else {
      const last = groups.at(-1)?.steps.at(-1);
      if (last) last.detail += `${line.trim()}\n`;
    }
  }
  for (const { steps } of groups) for (const step of steps) step.detail = step.detail.trim();
  return groups.filter(({ steps }) => steps.length);
}

const count = (text: string) => readSteps(text).reduce((sum, { steps }) => sum + steps.length, 0);

export function stepKeys(parts: ChecklistPart[]) {
  return parts.flatMap(({ text }, part) => Array.from({ length: count(text) }, (_, step) => `${part}.${step}`));
}

export function progress({ parts, done }: Pick<Checklist, 'parts' | 'done'>) {
  const keys = stepKeys(parts);
  return { done: keys.filter((key) => done[key]).length, total: keys.length };
}

/** The quoted lines of a step: a message that we send as it is. */
export const messageIn = (detail: string) =>
  detail.split('\n').filter((line) => line.startsWith('>')).map((line) => line.replace(/^>\s?/, '')).join('\n').trim();

/** The first day of this week (Monday) or month in Jakarta, as YYYY-MM-DD. */
export function periodStart(repeat: Exclude<Repeat, ''>, now: Date) {
  const day = new Date(now.getTime() + 7 * 3_600_000);
  if (repeat === 'monthly') day.setUTCDate(1);
  else day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

/** Whether this repeating SOP was not started yet in this week or month. */
export function isDue(sop: Pick<Sop, 'id' | 'repeat'>, checklists: Checklist[], now: Date) {
  if (!sop.repeat) return false;
  const start = Date.parse(`${periodStart(sop.repeat, now)}T00:00:00+07:00`);
  return !checklists.some(({ parts, createdAt }) => parts.some(({ sopId }) => sopId === sop.id) && Date.parse(createdAt) >= start);
}

/** What goes into the project checklist of a won lead, in order. */
export const projectSops = (sops: Sop[], services: Array<ServiceDetailPageId | null>) =>
  sops.filter(({ onWin, service }) => onWin && (!service || services.includes(service)));

export const maxSopText = 40_000;
export const maxSops = 60;

/** What is wrong with it, in words we can show. Null when it can be saved. */
export function sopProblem({ title, text }: Pick<Sop, 'title' | 'text'>) {
  if (!title.trim()) return 'Give it a title.';
  if (!count(text)) return 'Write at least one step. A step is a line that starts with “- ”.';
  if (count(text) > 200) return 'This has more than 200 steps. Split it in two.';
  const first = text.split('\n').find((line) => line.trim() && !/^#+\s/.test(line));
  return first && !/^[-*]\s/.test(first) ? 'Start with a step (“- ”) before you explain it.' : null;
}

const text = (value: unknown, max: number) => (typeof value === 'string' && value.length <= max ? value.trimEnd() : null);

function readSop(input: unknown): Sop | null {
  if (!isObject(input)) return null;
  const id = text(input.id, 60);
  const title = text(input.title, 200);
  const summary = text(input.summary ?? '', 1000);
  const words = text(input.text, maxSopText);
  const service = input.service ?? null;
  const repeat = input.repeat ?? '';
  const position = input.position ?? 0;
  if (!id || !/^[a-z0-9-]+$/.test(id) || title === null || summary === null || words === null) return null;
  if (service !== null && !serviceDetailPageIds.includes(service as ServiceDetailPageId)) return null;
  if (repeat !== '' && repeat !== 'weekly' && repeat !== 'monthly') return null;
  if (!Number.isInteger(position) || Math.abs(position as number) > 10_000) return null;
  const sop: Sop = {
    id, title: title.trim(), summary: summary.trim(), text: words, repeat,
    service: service as Sop['service'], position: position as number, onWin: input.onWin === true
  };
  return sopProblem(sop) ? null : sop;
}

/** From the editor or a file: all of them are right, or none is saved. */
export function validateSops(input: unknown): Sop[] | null {
  const list = isObject(input) ? input.sops : null;
  if (!Array.isArray(list) || !list.length || list.length > maxSops) return null;
  const sops = list.map(readSop);
  if (sops.some((sop) => !sop) || new Set(sops.map((sop) => sop!.id)).size !== sops.length) return null;
  return sops as Sop[];
}
