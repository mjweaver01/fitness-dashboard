<template>
  <!-- on phones: lift and weight on one line, date and notes under it -->
  <table class="block w-full text-left text-sm sm:table">
    <thead class="hidden text-xs text-[var(--ink-2)] sm:table-header-group">
      <tr>
        <th class="py-1.5 font-medium">Date</th>
        <th v-if="!oneLift" class="py-1.5 font-medium">Lift</th>
        <th class="py-1.5 font-medium">Weight</th>
        <th class="py-1.5 font-medium">Notes</th>
      </tr>
    </thead>
    <tbody class="block sm:table-row-group">
      <tr v-for="pr in prs" :key="`${pr.date}-${pr.lift}`"
        class="grid grid-cols-[1fr_auto] gap-x-3 border-t border-[var(--border)] py-2 align-top sm:table-row">
        <td class="sm:py-1.5 sm:pr-4 sm:whitespace-nowrap"
          :class="oneLift ? 'order-1' : 'order-3 col-span-2 text-xs text-[var(--ink-muted)] sm:text-sm sm:text-[var(--ink)]'">{{ dayLabel(pr.date) }}</td>
        <td v-if="!oneLift" class="order-1 font-medium sm:py-1.5 sm:pr-4 sm:font-normal sm:whitespace-nowrap">{{ pr.lift }}</td>
        <td class="order-2 font-medium whitespace-nowrap tabular-nums sm:py-1.5 sm:pr-4">{{ times(pr.load) }}</td>
        <td class="order-4 col-span-2 text-[var(--ink-2)] sm:py-1.5">{{ pr.notes }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { PrHistoryEntry } from '../../types';
import { dayLabel, times } from '../format';

export default {
  name: 'PrTable',
  props: {
    prs: { type: Array as PropType<PrHistoryEntry[]>, required: true },
    /** All the same lift, so its name isn't repeated on every row */
    oneLift: { type: Boolean, default: false },
  },
  methods: { dayLabel, times },
};
</script>
