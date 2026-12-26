import { maxSeats, type GuestInput } from './types';

export type GuestListProblem = { line: number; what: 'name' | 'seats' | 'phone' };

/**
 * Reads a pasted guest list, one guest per line: name, seats, phone, group. Copied from a sheet the parts are split
 * by tabs; typed by hand, by commas or semicolons. Only the name is needed.
 */
export function readGuestList(value: string): { guests: GuestInput[]; problems: GuestListProblem[] } {
  const guests: GuestInput[] = [];
  const problems: GuestListProblem[] = [];
  value.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const [name = '', seats = '', phone = '', ...group] = line
      .split(line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',')
      .map((part) => part.trim());
    if (index === 0 && /^(nama|name)$/i.test(name)) return;
    const count = seats === '' ? 1 : Number(seats);
    if (!name || name.length > 80) problems.push({ line: index + 1, what: 'name' });
    else if (!Number.isInteger(count) || count < 1 || count > maxSeats)
      problems.push({ line: index + 1, what: 'seats' });
    else if (phone.length > 24) problems.push({ line: index + 1, what: 'phone' });
    else guests.push({ name, seats: count, phone, groupName: group.join(' ').slice(0, 40) });
  });
  return { guests, problems };
}
