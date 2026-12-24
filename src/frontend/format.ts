import type { WeightEntry } from '../types';
import { daysBetween, localToday } from '../shared/date';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-07-02" → "Jul 2" (dates are local, no timezone math needed) */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}`;
}

/** "Jul 2", plus the year once it isn't this year's: "Jul 2, 2025" */
export function dayLabel(iso: string): string {
  const year = iso.slice(0, 4);
  const short = shortDate(iso);
  return short === iso || year === localToday().slice(0, 4) ? short : `${short}, ${year}`;
}

/** "2026-12-22" → "Tue, Dec 22" (with the year when it isn't this one) */
export function weekdayDate(iso: string): string {
  const day = new Date(`${iso}T12:00:00`);
  return Number.isNaN(day.getTime()) ? iso : `${DAYS[day.getDay()]}, ${dayLabel(iso)}`;
}

/** "2026-12-22" → "Tue 22", under a month's heading */
export function dayInMonth(iso: string): string {
  return `${DAYS[new Date(`${iso}T12:00:00`).getDay()]} ${Number(iso.slice(8))}`;
}

/** "2026-12" → "December 2026", or "Dec" (with the year when it isn't this one: "Dec 2026") */
export function monthLabel(month: string, form: 'long' | 'short', today = localToday()): string {
  const [year = '', m] = month.split('-');
  if (form === 'long') return `${MONTHS_LONG[Number(m) - 1]} ${year}`;
  const short = MONTHS[Number(m) - 1] ?? month;
  return year === today.slice(0, 4) ? short : `${short} ${year}`;
}

/** "Today · Thu, Dec 24" for the days around now; otherwise just the date */
export function relativeDate(iso: string, today = localToday()): string {
  const near: Record<number, string> = { [-1]: 'Yesterday', 0: 'Today', 1: 'Tomorrow' };
  const word = near[daysBetween(today, iso)];
  return word ? `${word} · ${weekdayDate(iso)}` : weekdayDate(iso);
}

/** Rep maxes keep their reps — "255 × 3" is not the same claim as "255" */
export function load(pr: { weight: number; reps?: number }): string {
  return pr.reps ? `${pr.weight} × ${pr.reps}` : `${pr.weight}`;
}

/** "225 / 210x3" → "225 / 210 × 3" */
export function times(text: string): string {
  return text.replace(/(?<=\d)\s*x\s*(?=\d)/g, ' × ');
}

/** 187 against 175 → "12 lbs above your 175 goal" */
export function goalGap(weight: number, goal: number): string {
  const gap = Math.round((weight - goal) * 10) / 10;
  if (Math.abs(gap) < 0.5) return `At your ${goal} goal`;
  return `${Math.abs(gap)} lbs ${gap > 0 ? 'above' : 'below'} your ${goal} goal`;
}

/** The latest weigh-in against the one before, and whether it moved toward the goal */
export function weightChange(
  weights: WeightEntry[],
  goal: number
): { text: string; closer: boolean } | null {
  const [before, latest] = weights.slice(-2);
  if (!before || !latest) return null;
  const change = Math.round((latest.weight - before.weight) * 10) / 10;
  const since = `since ${dayLabel(before.date)}`;
  if (!change) return { text: `Same as ${dayLabel(before.date)}`, closer: false };
  return {
    text: `${change > 0 ? 'Up' : 'Down'} ${Math.abs(change)} lbs ${since}`,
    closer: Math.abs(latest.weight - goal) < Math.abs(before.weight - goal),
  };
}
