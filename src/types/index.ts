/** Shared types — imported by both the Bun API and the Vue frontend. */

export interface WeightEntry {
  /** ISO date (fuzzy dates like "~Jan 2026" resolve to mid-month) */
  date: string;
  /** Original date text from the log, e.g. "~Jun 2026" */
  label: string;
  /** Midpoint when the log records a range like "155–160" */
  weight: number;
  min?: number;
  max?: number;
  notes: string;
}

export interface Milestone {
  target: number;
  reached: boolean;
  note: string;
}

export type SessionType = 'ME' | 'DE' | 'accessory' | 'recovery' | 'rest';

export interface PrEvent {
  lift: string;
  weight: number;
  /** Set for rep maxes, e.g. "235 x3 (PR)" — singles leave it out */
  reps?: number;
}

export interface SessionRow {
  /** Raw markdown cells, one per table header */
  cells: string[];
  /** The exercise was struck out or marked ⛔ */
  skipped: boolean;
}

/** One piece of a workout entry, in the order the log has it */
export type SessionBlock =
  | { kind: 'text'; text: string }
  | { kind: 'table'; headers: string[]; rows: SessionRow[] };

export interface Session {
  date: string;
  /** Not done yet: after the last ✓'d entry, and not a rest day already past */
  planned: boolean;
  title: string;
  type: SessionType;
  /** Session rating out of 10, when one was logged */
  feel?: number;
  /** Comment written after the rating, e.g. "front squats were hard" */
  feelNote?: string;
  /** Notes and exercise tables, as raw markdown */
  blocks: SessionBlock[];
  /** Rows marked "(PR)" in the exercise table */
  prs: PrEvent[];
}

/** A row of the "Current PRs" table in Progress/PR Log.md */
export interface PrRecord {
  lift: string;
  weight: number;
  /** Set when the PR is a rep max, e.g. "255x3" */
  reps?: number;
  /** What the log adds after the number, e.g. "30°; triple 185x3" */
  detail: string;
  date: string;
}

/** A row of the PR Log's "History (newest first)" table */
export interface PrHistoryEntry {
  date: string;
  lift: string;
  /** As logged, since one entry can hold two PRs: "225 / 210x3" */
  load: string;
  notes: string;
}

/** A row of Progress/Measurements.md — tape numbers alongside scale weight */
export interface Measurement {
  date: string;
  weight: string;
  chest: string;
  arm: string;
  waist: string;
  neck: string;
  thigh: string;
  notes: string;
}

/** A prescribed accessory load from the "At a glance" table in Progress/Accessory Working Weights.md */
export interface WorkingWeight {
  /** The group row it sits under, e.g. "Pulling" (from `| **— Pulling —** | | | |`) */
  group: string;
  exercise: string;
  weight: string;
  reps: string;
  /** Status cell with the ✅ / ⚠️ marker stripped, e.g. "11/12 (4x8)" — often empty */
  basis: string;
  /** Marked ⚠️ — an estimate that's never been logged */
  estimate: boolean;
}

/** A logged accessory set from the "Logged sets" table — replaces an estimate */
export interface AccessoryActual {
  date: string;
  exercise: string;
  load: string;
  notes: string;
}

/** One speed lift's 3-step DE wave, e.g. Speed Bench: 120 / 130 / 140 */
export interface SpeedLift {
  lift: string;
  /** The max it's calculated from, e.g. "bench 235 (11/30)" */
  basis: string;
  steps: { label: string; weight: string }[];
}

/** The "Speed work (DE days)" section: the wave grid plus what the next sessions load */
export interface SpeedWork {
  lifts: SpeedLift[];
  /** The "**Next up:**" line, wiki-links stripped */
  nextUp: string;
}

/** A standing caution any AI programming a session should read */
export interface StandingCaution {
  issue: string;
  detail: string;
  implication: string;
}

/** A dated entry from the Injury & Pain Log */
export interface Incident {
  date: string;
  what: string;
  context: string;
  followUp: string;
}

export interface MealDay {
  date: string;
  trainingDay: boolean;
  calories: string;
  protein: string;
  /** Goals met — a "✓" in the totals row or "goals met" in the notes */
  met: boolean;
  notes: string;
}

export interface Dashboard {
  /** Target bodyweight in lbs, from the Weight Log's goal line */
  goal: number;
  weights: WeightEntry[];
  milestones: Milestone[];
  sessions: Session[];
  prs: PrRecord[];
  prHistory: PrHistoryEntry[];
  meals: MealDay[];
  measurements: Measurement[];
  workingWeights: WorkingWeight[];
  speedWork: SpeedWork;
  /** The "**Right now:**" progression note, if any */
  accessoryFocus: string;
  accessoryActuals: AccessoryActual[];
  cautions: StandingCaution[];
  incidents: Incident[];
}
