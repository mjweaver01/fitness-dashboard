import type { PrEvent, Session, SessionBlock, SessionRow, SessionType } from '../types';
import { plain, sections, tableRow } from './markdown';

function classify(title: string): SessionType {
  if (/^ME\b/.test(title)) return 'ME';
  if (/^DE\b/.test(title)) return 'DE';
  if (/\brest\b|\bno training\b|\btravel\b/i.test(title)) return 'rest';
  if (/recovery/i.test(title)) return 'recovery';
  return 'accessory'; // vacation band work, arm days, etc.
}

/**
 * Sets marked "(PR)": "… / **235 x3 (PR)**", "130 x3 strict (PR)", "top set 265 (PR)".
 * One row can hold several, e.g. a triple and then a single.
 */
function findPrs(blocks: SessionBlock[]): PrEvent[] {
  const prs: PrEvent[] = [];
  for (const block of blocks) {
    if (block.kind !== 'table') continue;
    for (const { cells } of block.rows) {
      const lift = plain(cells[0] ?? '').replace(/\s*\(.*$/, '');
      const sets = cells.slice(1).join(' | ').replace(/\*\*/g, '');
      for (const match of sets.matchAll(
        /(\d+(?:\.\d+)?)(?:\s*x\s*(\d+))?(?:\s+[a-z]+)*\s*\(PR\)/gi
      )) {
        const reps = Number(match[2] ?? 1);
        if (lift) prs.push({ lift, weight: Number(match[1]), ...(reps > 1 && { reps }) });
      }
    }
  }
  return prs;
}

/** An entry's body → paragraphs and tables, in log order. The Feel line is read separately. */
function parseBlocks(body: string): SessionBlock[] {
  const blocks: SessionBlock[] = [];
  let table: { headers: string[]; rows: SessionRow[] } | null = null;
  let inParagraph = false;

  for (const raw of body.split('\n')) {
    const line = raw.trim();

    if (line.startsWith('|')) {
      inParagraph = false;
      const cells = tableRow(line);
      if (!cells) continue; // the |---| separator, or a blank row
      if (table) {
        const skipped = /^~~.*~~$/.test(cells[0] ?? '') || cells.some(c => c.startsWith('⛔'));
        table.rows.push({ cells, skipped });
      } else {
        table = { headers: cells, rows: [] };
        blocks.push({ kind: 'table', ...table });
      }
      continue;
    }

    table = null;
    if (!line || /^-{3,}$/.test(line) || line.startsWith('**Feel:**')) {
      inParagraph = false;
      continue;
    }

    const text = line.replace(/^\*\*Notes:\*\*\s*/, '').replace(/^#+\s+/, '');
    if (!text) continue;
    const last = blocks[blocks.length - 1];
    if (inParagraph && last?.kind === 'text') last.text += ` ${text}`;
    else blocks.push({ kind: 'text', text });
    inParagraph = true;
  }
  return blocks;
}

/** Local calendar day as "YYYY-MM-DD" */
function localToday(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Headings read "## YYYY-MM-DD — Title", plus " ✓" once done.
 *
 * Entries before mid-September never got a ✓, and rest days still don't, so a missing ✓
 * alone doesn't mean planned. Everything up to the last ✓ has happened; after it, an entry
 * is planned — unless it's a rest day that has already gone by. "(Planned)" in a heading is
 * dropped, since the July entries that carry it were done.
 */
export function parseWorkoutLog(md: string, today = localToday()): Session[] {
  const entries: { session: Session; done: boolean }[] = [];

  for (const { heading, body } of sections(md)) {
    const match = heading.match(/^(\d{4}-\d{2}-\d{2})\s*(?:\(Planned\)\s*)?[—–-]\s*(.+)$/i);
    if (!match?.[1] || !match[2]) continue;

    const title = match[2].replace(/\s*(?:✓|✅|\(Planned\))/gi, '').trim();
    const [, feel, feelNote] =
      body.match(/\*\*Feel:\*\*\s*(\d+(?:\.\d+)?)(?:\/10)?(?:[ \t]*[—–-][ \t]*(.+))?/) ?? [];
    const blocks = parseBlocks(body);
    entries.push({
      done: /[✓✅]/u.test(heading),
      session: {
        date: match[1],
        planned: false,
        title,
        type: classify(title),
        ...(feel && { feel: Number(feel) }),
        ...(feelNote && { feelNote: feelNote.trim() }),
        blocks,
        prs: findPrs(blocks),
      },
    });
  }

  entries.sort((a, b) => a.session.date.localeCompare(b.session.date));
  const lastDone = entries.findLast(e => e.done)?.session.date ?? '';
  return entries.map(({ session }) => ({
    ...session,
    planned: session.date > lastDone && !(session.type === 'rest' && session.date < today),
  }));
}
