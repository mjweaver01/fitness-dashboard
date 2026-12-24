const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "2026-12-22" → "Tue, Dec 22, 2026" */
export function longDate(iso: string): string {
  const day = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(day.getTime())) return iso;
  return `${DAYS[day.getDay()]}, ${shortDate(iso)}, ${iso.slice(0, 4)}`;
}

/** Rep maxes keep their reps — "255 × 3" is not the same claim as "255" */
export function load(pr: { weight: number; reps?: number }): string {
  return pr.reps ? `${pr.weight} × ${pr.reps}` : `${pr.weight}`;
}

/** "2026-07-02" → "Jul 2" (dates are local, no timezone math needed) */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const name = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  return `${name} ${d}`;
}
