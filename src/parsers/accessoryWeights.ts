import type { AccessoryActual, SpeedLift, SpeedWork, WorkingWeight } from '../types';
import { plain, sections, tableRow } from './markdown';

/** Body of the first `## ` section whose heading starts with `prefix` ('' when missing). */
function sectionBody(md: string, prefix: string): string {
  return sections(md).find(s => s.heading.startsWith(prefix))?.body ?? '';
}

/** `**Label:** text` anywhere in a section → text, markdown and wiki-links stripped. */
function labelledLine(body: string, label: string): string {
  const line = body.split('\n').find(l => l.trim().startsWith(`**${label}:**`));
  if (!line) return '';
  return plain(
    line
      .trim()
      .slice(`**${label}:**`.length)
      .replace(/\s*Full detail in \[\[[^\]]*\]\]\.?/g, '')
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1'),
  );
}

/**
 * Reads Progress/Accessory Working Weights.md:
 *
 * - `## At a glance` — one 4-column table (Exercise | Weight | Sets x Reps | Status). Group rows
 *   look like `| **— Pulling —** | | | |`; status is ✅ (logged) or ⚠️ (estimate) plus optional detail.
 * - `## Speed work` — a Step × lift grid (50 / 55 / 60%), a `*Based on*` row, and a `**Next up:**` line.
 * - `## When to add weight` — an optional `**Right now:**` focus note.
 * - `## Logged sets` — dated actuals (older vaults call it "Log actuals here").
 */
export function parseAccessoryWeights(md: string): {
  workingWeights: WorkingWeight[];
  speedWork: SpeedWork;
  focus: string;
  actuals: AccessoryActual[];
} {
  // --- Working weights ---
  const workingWeights: WorkingWeight[] = [];
  let group = '';
  for (const line of sectionBody(md, 'At a glance').split('\n')) {
    const cells = tableRow(line);
    if (!cells || cells.length !== 4) continue;
    const [exercise = '', weight = '', reps = '', status = ''] = cells;
    if (!exercise || exercise === 'Exercise') continue;

    const groupRow = plain(exercise).match(/^—\s*(.+?)\s*—$/);
    if (groupRow?.[1] && !weight && !reps) {
      group = groupRow[1];
      continue;
    }

    const estimate = /⚠|estimate/i.test(status);
    workingWeights.push({
      group,
      exercise: plain(exercise),
      weight: plain(weight),
      reps: plain(reps),
      basis: plain(status.replace(/[✅⚠️️]/g, '')),
      estimate,
    });
  }

  // --- Speed work grid ---
  const speedBody = sectionBody(md, 'Speed work');
  const lifts: SpeedLift[] = [];
  for (const line of speedBody.split('\n')) {
    const cells = tableRow(line);
    if (!cells || cells.length < 2) continue;
    const [first = '', ...rest] = cells;
    const label = plain(first);

    if (label === 'Step') {
      for (const name of rest) lifts.push({ lift: plain(name), basis: '', steps: [] });
    } else if (/^based on$/i.test(label)) {
      rest.forEach((cell, i) => {
        const lift = lifts[i];
        if (lift) lift.basis = plain(cell);
      });
    } else {
      rest.forEach((cell, i) => {
        lifts[i]?.steps.push({ label, weight: plain(cell) });
      });
    }
  }
  const speedWork: SpeedWork = { lifts, nextUp: labelledLine(speedBody, 'Next up') };

  // --- Focus note ---
  const focus = labelledLine(sectionBody(md, 'When to add weight'), 'Right now');

  // --- Logged actuals ---
  const actuals: AccessoryActual[] = [];
  const logBody = sectionBody(md, 'Logged sets') || sectionBody(md, 'Log actuals here');
  for (const line of logBody.split('\n')) {
    const cells = tableRow(line);
    if (!cells || cells.length !== 4 || cells[0] === 'Date') continue;
    const [date = '', exercise = '', load = '', notes = ''] = cells;
    if (date) actuals.push({ date: plain(date), exercise: plain(exercise), load: plain(load), notes: plain(notes) });
  }
  actuals.sort((a, b) => b.date.localeCompare(a.date)); // newest first

  return { workingWeights, speedWork, focus, actuals };
}
