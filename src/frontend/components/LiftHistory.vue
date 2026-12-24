<template>
  <div class="card max-sm:p-3!">
    <p v-if="!history.length" class="text-sm text-[var(--ink-muted)]">No PRs logged yet.</p>
    <template v-else>
      <ChipRow :chips="lifts" :selected="lift" label="Lift" @select="lift = $event" />

      <AllLiftsChart v-if="lift === 'all'" class="mt-4" :history="history" />
      <LineChart v-else-if="points.length > 1" class="mt-4" :points="points" :label="`${lift} PRs over time`" />
      <p v-if="dotNote" class="mt-1 text-xs text-[var(--ink-muted)]">{{ dotNote }}</p>

      <p class="mt-4 mb-2 text-sm text-[var(--ink-2)]">{{ summary }}</p>
      <PrTable :prs="shown" :one-lift="lift !== 'all'" />
    </template>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { PrHistoryEntry } from '../../types';
import type { ChartPoint } from '../chart';
import { dayLabel } from '../format';
import { MAINS, prPoints, shortLift } from '../lifts';
import AllLiftsChart from './AllLiftsChart.vue';
import ChipRow, { type Chip } from './ChipRow.vue';
import LineChart from './LineChart.vue';
import PrTable from './PrTable.vue';

const ALL = 'all';

/** Every logged PR, one lift at a time or all together */
export default {
  name: 'LiftHistory',
  components: { AllLiftsChart, ChipRow, LineChart, PrTable },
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
        ...others.map(name => ({ id: name, label: shortLift(name) })),
      ];
    },
    shown(): PrHistoryEntry[] {
      return this.lift === ALL ? this.history : this.history.filter(pr => pr.lift === this.lift);
    },
    points(): ChartPoint[] {
      return this.lift === ALL ? [] : prPoints(this.shown);
    },
    /** Explains the open dots, and the break in the line, wherever they show up */
    dotNote(): string {
      const points = this.lift === ALL ? this.lifts.flatMap(({ id }) => prPoints(this.history.filter(pr => pr.lift === id))) : this.points;
      if (points.length < 2 || !points.some(p => p.hollow) || points.every(p => p.hollow)) return '';
      const dots = 'Open dots are sets of 2 or more reps, filled dots are singles.';
      return points.some(p => p.gap) ? `${dots} A lighter set after a heavier single isn't a drop, so no line joins them.` : dots;
    },
    summary(): string {
      const count = this.shown.length;
      const first = this.shown[count - 1]!;
      return count === 1 ? '1 PR logged' : `${count} PRs since ${dayLabel(first.date)}`;
    },
  },
};
</script>
