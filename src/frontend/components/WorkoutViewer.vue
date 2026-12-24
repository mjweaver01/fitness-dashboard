<template>
  <div class="card scroll-mt-4">
    <div class="flex items-center justify-between gap-4">
      <h2 class="font-semibold">Workouts</h2>
      <div class="flex items-center gap-2">
        <button v-if="latest && date !== latest.date" type="button"
          class="h-10 px-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-2)]" @click="open(latest)">
          Latest
        </button>
        <button type="button" :class="stepClass" :disabled="!previous" aria-label="Previous workout"
          title="Previous (←)" @click="open(previous)">
          ←
        </button>
        <button type="button" :class="stepClass" :disabled="!next" aria-label="Next workout" title="Next (→)"
          @click="open(next)">
          →
        </button>
      </div>
    </div>

    <p v-if="!session" class="mt-3 text-sm text-[var(--ink-muted)]">No workouts logged yet.</p>

    <template v-else>
      <div class="mt-3" aria-live="polite">
        <p class="text-sm text-[var(--ink-2)]">{{ longDate(session.date) }}</p>
        <h3 class="text-xl font-semibold">{{ session.title }}</h3>
        <p class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-2)]">
          <span v-if="session.planned"
            class="rounded-[4px] border border-dashed border-[var(--ink-muted)] px-1.5 py-px font-medium text-[var(--ink)]">
            Planned, not done yet
          </span>
          <span class="flex items-center gap-1.5">
            <span class="h-3 w-3 rounded-[3px]"
              :style="{ background: typeColor[session.type], opacity: session.planned ? '0.45' : '1' }" />
            {{ typeLabel[session.type] }}
          </span>
          <span v-if="session.feel !== undefined">
            Feel <strong class="font-semibold text-[var(--ink)]">{{ session.feel }}</strong> / 10
            <template v-if="session.feelNote">· {{ session.feelNote }}</template>
          </span>
          <span v-for="pr in session.prs" :key="`${pr.lift}-${load(pr)}`" class="font-medium text-[var(--good)]">
            PR — {{ pr.lift }} {{ load(pr) }}
          </span>
        </p>
      </div>

      <template v-for="(block, i) in blocks" :key="`${session.date}-${i}`">
        <h4 v-if="i === notesAt" class="mt-5 text-xs font-medium tracking-wide text-[var(--ink-2)] uppercase">Notes</h4>
        <p v-if="block.kind === 'text'" class="mt-2 max-w-prose text-sm text-[var(--ink-2)]">
          <InlineMarkdown :text="block.text" />
        </p>

        <!-- a table on wide screens; on phones each exercise stacks into its own block -->
        <table v-else class="mt-4 block w-full text-left text-sm sm:table">
          <thead class="hidden text-xs text-[var(--ink-2)] sm:table-header-group">
            <tr>
              <th v-for="header in block.headers" :key="header" class="py-1.5 pr-4 font-medium last:pr-0">{{ header }}</th>
            </tr>
          </thead>
          <tbody class="block sm:table-row-group">
            <tr v-for="(row, r) in block.rows" :key="r"
              class="block border-t border-[var(--border)] py-2 align-top sm:table-row sm:py-0"
              :class="{ 'opacity-60': row.skipped }">
              <td v-for="(cell, c) in row.cells" :key="c" class="sm:table-cell sm:py-1.5 sm:pr-4 sm:last:pr-0"
                :class="[cell && !(row.skipped && cell === '—') ? 'block' : 'hidden', cellClass(block.headers[c])]">
                <InlineMarkdown :text="cell" />
              </td>
            </tr>
          </tbody>
        </table>
      </template>

      <label class="mt-4 flex w-fit items-center gap-2 text-xs text-[var(--ink-muted)]">
        <input v-model="withRest" type="checkbox" class="accent-[var(--series)] [color-scheme:light_dark]" />
        Include rest days when flipping
      </label>
    </template>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Session, SessionBlock } from '../../types';
import { load, longDate } from '../format';
import { latestWorkout, typeColor, typeLabel } from '../sessionType';
import InlineMarkdown from './InlineMarkdown';

export default {
  name: 'WorkoutViewer',
  components: { InlineMarkdown },
  props: {
    /** Every logged day, oldest first */
    sessions: { type: Array as PropType<Session[]>, required: true },
    /** The open day — v-model:date, so the heatmap can drive it too */
    date: { type: String, required: true },
  },
  emits: { 'update:date': (_date: string) => true },
  data: () => ({
    withRest: false,
    typeColor,
    typeLabel,
    stepClass:
      'h-10 w-10 rounded-lg border border-[var(--border)] text-[var(--ink-2)] enabled:hover:text-[var(--ink)] disabled:opacity-30',
  }),
  computed: {
    session(): Session | undefined {
      return this.sessions.find(s => s.date === this.date);
    },
    latest(): Session | undefined {
      return latestWorkout(this.sessions);
    },
    /** How many of the entry's blocks are notes written above its first table */
    leading(): number {
      return Math.max(0, this.session?.blocks.findIndex(b => b.kind === 'table') ?? 0);
    },
    /** What was lifted comes first; the notes above it in the log move below. */
    blocks(): SessionBlock[] {
      const blocks = this.session?.blocks ?? [];
      return [...blocks.slice(this.leading), ...blocks.slice(0, this.leading)];
    },
    /** Where the moved notes start, or -1 when nothing moved */
    notesAt(): number {
      return this.leading ? this.blocks.length - this.leading : -1;
    },
    /** Days the arrows stop at; a rest day opened from the heatmap still steps to its neighbours */
    stops(): Session[] {
      return this.withRest ? this.sessions : this.sessions.filter(s => s.type !== 'rest');
    },
    previous(): Session | undefined {
      return this.stops.findLast(s => s.date < this.date);
    },
    next(): Session | undefined {
      return this.stops.find(s => s.date > this.date);
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onKey);
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKey);
  },
  methods: {
    load,
    longDate,
    open(session: Session | undefined) {
      if (session) this.$emit('update:date', session.date);
    },
    onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowLeft') this.open(this.previous);
      else if (event.key === 'ArrowRight') this.open(this.next);
    },
    /** Weights lead; sets and notes sit back. Headers vary, e.g. "Band" or "Distance" */
    cellClass(header = ''): string {
      if (/^(exercise|movement)$/i.test(header)) return 'font-medium sm:font-normal';
      if (/^(weight|band)$/i.test(header)) return 'tabular-nums';
      return 'text-[var(--ink-2)]';
    },
  },
};
</script>
