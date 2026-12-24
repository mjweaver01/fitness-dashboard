<template>
  <div class="card">
    <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 class="font-semibold">Accessory weights</h2>
      <p class="text-xs text-[var(--ink-muted)]">
        {{ loggedCount }} of {{ workingWeights.length }} logged<span v-if="estimateCount">
          · {{ estimateCount }} {{ estimateCount === 1 ? 'estimate' : 'estimates' }}</span>
      </p>
    </div>

    <p v-if="focus" class="mt-3 rounded-lg bg-[var(--series-wash)] px-3 py-2 text-sm">
      <span class="font-medium">Right now:</span> {{ focus }}
    </p>

    <!-- on phones: exercise and weight on one line, sets and status under them -->
    <table v-if="workingWeights.length" class="mt-2 block w-full text-left text-sm sm:table">
      <thead class="hidden text-xs text-[var(--ink-muted)] sm:table-header-group">
        <tr>
          <th class="pb-1 pr-4 font-normal">Exercise</th>
          <th class="pb-1 pr-4 font-normal">Weight</th>
          <th class="pb-1 pr-4 font-normal">Sets × reps</th>
          <th class="pb-1 font-normal">Last logged</th>
        </tr>
      </thead>
      <tbody v-for="group in groups" :key="group.name" class="block sm:table-row-group">
        <tr v-if="group.name" class="block sm:table-row">
          <th colspan="4" scope="rowgroup"
            class="block pt-4 pb-1 text-[11px] font-medium tracking-wide text-[var(--ink-muted)] uppercase sm:table-cell">
            {{ group.name }}
          </th>
        </tr>
        <tr v-for="row in group.rows" :key="row.exercise"
          class="grid grid-cols-[1fr_auto] gap-x-3 border-t border-[var(--border)] py-2 align-top sm:table-row">
          <td class="sm:py-1.5 sm:pr-4">{{ row.exercise }}</td>
          <td class="font-medium whitespace-nowrap tabular-nums sm:py-1.5 sm:pr-4">{{ row.weight }}</td>
          <td class="whitespace-nowrap text-[var(--ink-2)] tabular-nums sm:py-1.5 sm:pr-4">{{ row.reps }}</td>
          <td class="sm:py-1.5" :class="row.estimate ? 'text-right sm:text-left' : 'col-span-2'">
            <span v-if="row.estimate"
              class="rounded-[4px] border border-[var(--border)] px-1.5 py-px text-xs text-[var(--ink-muted)]"
              title="Never logged, so adjust to feel">
              estimate
            </span>
            <span v-else-if="row.basis" class="text-xs text-[var(--ink-muted)]">{{ row.basis }}</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Logged sets — the real numbers behind the weights above -->
    <details v-if="actuals.length" class="mt-4">
      <summary class="cursor-pointer py-1 text-xs text-[var(--ink-muted)]">Logged sets ({{ actuals.length }})</summary>
      <ul class="mt-2 text-sm">
        <li v-for="actual in actuals" :key="`${actual.date}-${actual.exercise}`"
          class="grid gap-x-4 border-t border-[var(--border)] py-2 sm:grid-cols-[5rem_1fr_1fr_1.5fr]">
          <span class="text-xs text-[var(--ink-muted)] sm:text-sm">{{ dayLabel(actual.date) }}</span>
          <span>{{ actual.exercise }}</span>
          <span class="font-medium tabular-nums">{{ actual.load }}</span>
          <span class="text-[var(--ink-2)]">{{ actual.notes }}</span>
        </li>
      </ul>
    </details>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { AccessoryActual, WorkingWeight } from '../../types';
import { dayLabel } from '../format';

export default {
  name: 'AccessoryWeights',
  props: {
    workingWeights: { type: Array as PropType<WorkingWeight[]>, required: true },
    focus: { type: String, default: '' },
    actuals: { type: Array as PropType<AccessoryActual[]>, required: true },
  },
  computed: {
    /** Preserve the vault's group order rather than sorting alphabetically */
    groups(): { name: string; rows: WorkingWeight[] }[] {
      const byGroup = new Map<string, WorkingWeight[]>();
      for (const row of this.workingWeights) {
        const rows = byGroup.get(row.group) ?? [];
        rows.push(row);
        byGroup.set(row.group, rows);
      }
      return [...byGroup].map(([name, rows]) => ({ name, rows }));
    },
    estimateCount(): number {
      return this.workingWeights.filter(w => w.estimate).length;
    },
    loggedCount(): number {
      return this.workingWeights.length - this.estimateCount;
    },
  },
  methods: { dayLabel },
};
</script>
