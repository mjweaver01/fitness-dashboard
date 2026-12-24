<template>
  <div class="card max-sm:p-3!">
    <p v-if="!history.length" class="text-sm text-[var(--ink-muted)]">No PRs logged yet.</p>
    <template v-else>
      <ChipRow :chips="lifts" :selected="lift" label="Lift" @select="lift = $event" />

      <template v-if="points.length > 1">
        <LineChart class="mt-4" :points="points" :label="`${lift} PRs over time`" />
        <p v-if="points.some(p => p.hollow) && points.some(p => !p.hollow)" class="mt-1 text-xs text-[var(--ink-muted)]">
          Open dots are sets of 2 or more reps, filled dots are singles.
        </p>
      </template>

      <p class="mt-4 mb-2 text-sm text-[var(--ink-2)]">{{ summary }}</p>
      <PrTable :prs="shown" :one-lift="lift !== 'all'" />
    </template>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { parseLoad } from '../../parsers/markdown';
import type { PrHistoryEntry } from '../../types';
import { dayLabel, times } from '../format';
import { MAINS } from '../lifts';
import ChipRow, { type Chip } from './ChipRow.vue';
import LineChart, { type ChartPoint } from './LineChart.vue';
import PrTable from './PrTable.vue';

const ALL = 'all';

/** Every logged PR, one lift at a time or all together */
export default {
  name: 'LiftHistory',
  components: { ChipRow, LineChart, PrTable },
  props: {
    /** Newest first */
    history: { type: Array as PropType<PrHistoryEntry[]>, required: true },
  },
  data() {
    const main = MAINS.find(m => this.history.some(pr => pr.lift === m.lift));
    return { lift: main?.lift ?? ALL };
  },
  computed: {
    /** The main lifts lead, then the rest with the latest PR first */
    lifts(): Chip[] {
      const names = [...new Set(this.history.map(pr => pr.lift))];
      const mains = MAINS.filter(m => names.includes(m.lift));
      const others = names.filter(name => !mains.some(m => m.lift === name));
      return [
        ...mains.map(m => ({ id: m.lift, label: m.label })),
        { id: ALL, label: 'All lifts' },
        ...others.map(name => ({ id: name, label: name.replace(/\s*\(.*\)/, '') })),
      ];
    },
    shown(): PrHistoryEntry[] {
      return this.lift === ALL ? this.history : this.history.filter(pr => pr.lift === this.lift);
    },
    points(): ChartPoint[] {
      if (this.lift === ALL) return [];
      return [...this.shown].reverse().map(pr => {
        const { weight, reps = 1 } = parseLoad(pr.load)!; // the parser keeps only rows with a number
        return {
          date: pr.date, value: weight, hollow: reps > 1,
          title: times(pr.load), when: dayLabel(pr.date), notes: pr.notes,
        };
      });
    },
    summary(): string {
      const count = this.shown.length;
      const first = this.shown[count - 1]!;
      return count === 1 ? '1 PR logged' : `${count} PRs since ${dayLabel(first.date)}`;
    },
  },
};
</script>
