const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Smallest first; the first that keeps the axis to nine labels wins */
const TICK_STEPS = [5, 10, 20, 50, 100];

export interface ChartPoint {
  /** ISO day */
  date: string;
  value: number;
  /** Ends of a logged range, drawn as a whisker */
  min?: number;
  max?: number;
  /** Draws an open dot, for points that aren't quite like the others */
  hollow?: boolean;
  /** Can't be compared with the point before it, so no line joins them */
  gap?: boolean;
  /** Tooltip: "187 lbs", "Dec 24", and any note */
  title: string;
  when: string;
  notes: string;
}

/** A point, placed on the chart */
export interface Mark {
  x: number;
  y: number;
  point: ChartPoint;
}

/** Round axis ends around the values, with room above and below */
export function yScale(values: number[]): { min: number; max: number; ticks: number[] } {
  const low = Math.min(...values) - 3;
  const high = Math.max(...values) + 3;
  const fit = (step: number) => ({ min: Math.floor(low / step) * step, max: Math.ceil(high / step) * step, step });
  const { min, max, step } = TICK_STEPS.map(fit).find(d => (d.max - d.min) / d.step <= 8) ?? fit(200);
  const ticks = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  return { min, max, ticks };
}

/** The first of every month (or every second one) after the start */
export function monthTicks(start: number, end: number, every: number): { time: number; label: string }[] {
  const ticks = [];
  const cursor = new Date(start);
  cursor.setDate(1);
  cursor.setMonth(cursor.getMonth() + 1);
  while (cursor.getTime() <= end) {
    ticks.push({ time: cursor.getTime(), label: MONTH_NAMES[cursor.getMonth()] ?? '' });
    cursor.setMonth(cursor.getMonth() + every);
  }
  return ticks;
}

/** An SVG path through the marks, lifting the pen at each gap */
export function linePath(marks: Mark[]): string {
  return marks.map((m, i) => `${i === 0 || m.point.gap ? 'M' : 'L'}${m.x},${m.y}`).join(' ');
}
