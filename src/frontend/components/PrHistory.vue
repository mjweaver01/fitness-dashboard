<template>
  <div class="card">
    <h2 class="font-semibold">PR history</h2>
    <p class="text-sm text-[var(--ink-2)]">Every main-lift PR, newest first</p>

    <!-- on phones: lift and weight on one line, date and notes under it -->
    <table class="mt-4 block w-full text-left text-sm sm:table">
      <thead class="hidden text-xs text-[var(--ink-2)] sm:table-header-group">
        <tr>
          <th class="py-1.5 font-medium">Date</th>
          <th class="py-1.5 font-medium">Lift</th>
          <th class="py-1.5 font-medium">Weight</th>
          <th class="py-1.5 font-medium">Notes</th>
        </tr>
      </thead>
      <tbody class="block sm:table-row-group">
        <tr v-for="pr in shown" :key="`${pr.date}-${pr.lift}`"
          class="grid grid-cols-[1fr_auto] gap-x-3 border-t border-[var(--border)] py-2 align-top sm:table-row">
          <td class="order-3 col-span-2 text-xs text-[var(--ink-muted)] sm:py-1.5 sm:pr-4 sm:text-sm sm:whitespace-nowrap sm:text-[var(--ink)]">{{ dayLabel(pr.date) }}</td>
          <td class="order-1 font-medium sm:py-1.5 sm:pr-4 sm:font-normal sm:whitespace-nowrap">{{ pr.lift }}</td>
          <td class="order-2 font-medium whitespace-nowrap tabular-nums sm:py-1.5 sm:pr-4">{{ times(pr.load) }}</td>
          <td class="order-4 col-span-2 text-[var(--ink-2)] sm:py-1.5">{{ pr.notes }}</td>
        </tr>
      </tbody>
    </table>

    <button v-if="history.length > limit" type="button"
      class="mt-3 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-2)]" @click="expanded = !expanded">
      {{ expanded ? 'Show less' : `Show all ${history.length}` }}
    </button>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { PrHistoryEntry } from '../../types';
import { dayLabel } from '../format';

export default {
  name: 'PrHistory',
  props: {
    history: { type: Array as PropType<PrHistoryEntry[]>, required: true },
  },
  data: () => ({ expanded: false, limit: 8 }),
  computed: {
    shown(): PrHistoryEntry[] {
      return this.expanded ? this.history : this.history.slice(0, this.limit);
    },
  },
  methods: {
    dayLabel,
    /** "225 / 210x3" → "225 / 210 × 3" */
    times(load: string): string {
      return load.replace(/(\d)\s*x\s*(\d)/g, '$1 × $2');
    },
  },
};
</script>
