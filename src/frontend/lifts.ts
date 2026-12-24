import { parseLoad } from '../parsers/markdown';
import type { PrHistoryEntry, PrRecord, Session } from '../types';
import type { ChartPoint } from './chart';
import { dayLabel, times } from './format';

export const MAINS = [
  { label: 'Bench', lift: 'Bench Press' },
  { label: 'Box squat', lift: 'Box Squat' },
  { label: 'Deadlift', lift: 'Conventional Deadlift' },
];

/** The current PRs of the three main lifts */
export function mainLifts(prs: PrRecord[]): { label: string; pr: PrRecord }[] {
  return MAINS.flatMap(({ label, lift }) => {
    const pr = prs.find(p => p.lift === lift);
    return pr ? [{ label, pr }] : [];
  });
}

/** "Overhead Press (strict)" → "Overhead Press" */
export const shortLift = (name: string) => name.replace(/\s*\(.*\)/, '');

/**
 * One lift's PRs as chart points, oldest first. Every row is a PR, so a lower number than
 * the one before means more reps (130 × 3 after a 135 single), never a weaker lift.
 */
export function prPoints(newestFirst: PrHistoryEntry[]): ChartPoint[] {
  let before = 0;
  return [...newestFirst].reverse().map(pr => {
    const { weight, reps = 1 } = parseLoad(pr.load)!; // the parser keeps only rows with a number
    const gap = weight < before;
    before = weight;
    return { date: pr.date, value: weight, hollow: reps > 1, gap, title: times(pr.load), when: dayLabel(pr.date), notes: pr.notes };
  });
}

export interface Target {
  lift: string;
  /** What to hit: "200 × 3" for a ramp to a top set, "140 lbs" for straight sets */
  load: string;
  /** Sets for straight work, e.g. "9 × 3" */
  sets: string;
}

const TOP_SET: Record<string, number> = { single: 1, double: 2, triple: 3 };

const plainCell = (text = '') => text.replace(/\*\*|~~|\(PR\)|[✓✗]/g, '').trim();

/** "**Close-Grip Bench** (work up to heavy triple)" → "Close-Grip Bench"; a "— wide stance" goes too */
const liftName = (cell?: string) => plainCell(cell).replace(/\s*\([^)]*\)|\s+—\s.*$/g, '');

/** Every exercise that isn't skipped, in order; the name is always the first column */
export function exerciseNames(session: Session): string[] {
  return session.blocks.flatMap(b =>
    b.kind === 'table' ? b.rows.filter(row => !row.skipped).map(row => liftName(row.cells[0])) : []
  );
}

/**
 * What a planned session is built around: its first exercise, plus the second one on
 * speed days that pair two lifts. Accessories stay in the full workout.
 */
export function targets(session: Session): Target[] {
  const table = session.blocks.find(b => b.kind === 'table');
  if (table?.kind !== 'table') return [];

  const column = (name: RegExp) => table.headers.findIndex(h => name.test(h));
  const [setsAt, weightAt] = [column(/^sets/i), column(/^(weight|band)$/i)];
  const rows = table.rows.filter(row => !row.skipped);
  const paired = rows.slice(0, 2).every(row => /^\W*speed/i.test(row.cells[0] ?? ''));

  return rows.slice(0, paired ? 2 : 1).map(({ cells }) => {
    const sets = plainCell(cells[setsAt]);
    const weight = plainCell(cells[weightAt]);
    const lift = liftName(cells[0]);

    // A ramp, "45 / 95 / 135 / 200": the last number is the one that counts
    const top = weight.split(' / ').pop()?.trim() ?? '';
    if (top === weight) {
      return { lift, load: weight === '—' ? '' : times(weight), sets: sets === '—' ? '' : times(sets) };
    }
    const named = Object.keys(TOP_SET).filter(word => new RegExp(`\\b${word}`, 'i').test(sets));
    const reps = named.length === 1 && /^\d+(\.\d+)?$/.test(top) ? ` × ${TOP_SET[named[0]!]}` : '';
    return { lift, load: times(top) + reps, sets: '' };
  });
}
