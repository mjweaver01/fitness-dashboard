<template>
  <div class="card">
    <h2 class="font-semibold">Weight</h2>
    <p v-if="latest" class="text-sm text-[var(--ink-2)]">
      {{ latest.weight }} lbs, {{ goalGap(latest.weight, goal).replace(/^At/, 'at') }}
    </p>
    <p v-else class="text-sm text-[var(--ink-muted)]">No weigh-ins yet.</p>

    <LineChart v-if="latest" class="mt-4" :points="points" :goal="goal" label="Weight over time" />

    <!-- everything the tooltip shows, without hovering -->
    <details v-if="latest" class="mt-3" :open="expanded">
      <summary class="cursor-pointer py-1 text-xs text-[var(--ink-muted)]">All weigh-ins ({{ entries.length }})</summary>
      <table class="mt-2 w-full text-left text-sm">
        <thead>
          <tr class="text-xs text-[var(--ink-2)]">
            <th class="py-1 font-medium">Date</th>
            <th class="py-1 font-medium">Weight</th>
            <th class="py-1 font-medium">Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in newestFirst" :key="entry.date" class="border-t border-[var(--border)] align-top">
            <td class="py-1.5 pr-4 whitespace-nowrap">{{ entryDate(entry) }}</td>
            <td class="py-1.5 pr-4 whitespace-nowrap tabular-nums">{{ entry.min !== undefined ? `${entry.min}–${entry.max}` : entry.weight }}</td>
            <td class="py-1.5 text-[var(--ink-2)]">{{ entry.notes }}</td>
          </tr>
        </tbody>
      </table>
    </details>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { WeightEntry } from '../../types';
import { dayLabel, goalGap } from '../format';
import type { ChartPoint } from '../chart';
import LineChart from './LineChart.vue';

export default {
  name: 'WeightChart',
  components: { LineChart },
  props: {
    entries: { type: Array as PropType<WeightEntry[]>, required: true },
    goal: { type: Number, required: true },
    /** Start with the list of weigh-ins open */
    expanded: { type: Boolean, default: false },
  },
  computed: {
    latest(): WeightEntry | undefined {
      return this.entries[this.entries.length - 1];
    },
    newestFirst(): WeightEntry[] {
      return [...this.entries].reverse();
    },
    points(): ChartPoint[] {
      return this.entries.map(e => ({
        date: e.date,
        value: e.weight,
        min: e.min,
        max: e.max,
        title: `${e.weight} lbs`,
        when: this.entryDate(e),
        notes: e.notes,
      }));
    },
  },
  methods: {
    goalGap,
    /** Exact days read like every other date; fuzzy ones keep the log's wording, "~Jan 2026" */
    entryDate(entry: WeightEntry): string {
      return entry.label === entry.date ? dayLabel(entry.date) : entry.label;
    },
  },
};
</script>
