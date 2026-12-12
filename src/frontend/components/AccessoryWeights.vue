<template>
  <div class="card">
    <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 class="font-semibold">Accessory working weights</h2>
      <p class="text-xs text-[var(--ink-muted)]">
        {{ loggedCount }} of {{ workingWeights.length }} logged<span v-if="estimateCount">
          · {{ estimateCount }} {{ estimateCount === 1 ? 'estimate' : 'estimates' }}</span>
      </p>
    </div>

    <!-- Speed work: the DE wave for each lift, step by step -->
    <section v-if="speedWork.lifts.length" class="mt-5">
      <h3 class="text-xs font-medium tracking-wide text-[var(--ink-2)] uppercase">Speed work · DE days</h3>
      <div class="mt-2 grid gap-3 sm:grid-cols-3">
        <div v-for="lift in speedWork.lifts" :key="lift.lift" class="rounded-lg border border-[var(--border)] p-3">
          <p class="text-sm font-semibold">{{ lift.lift }}</p>
          <p v-if="lift.basis" class="text-xs text-[var(--ink-muted)]">off {{ lift.basis }}</p>
          <ol class="mt-2 space-y-1">
            <li v-for="step in lift.steps" :key="step.label" class="flex items-baseline justify-between gap-3 text-sm">
              <span class="text-[var(--ink-2)]">{{ step.label }}</span>
              <span class="font-medium tabular-nums">{{ step.weight }}</span>
            </li>
          </ol>
        </div>
      </div>
      <p v-if="speedWork.nextUp" class="mt-3 text-sm">
        <span class="font-medium">Next up:</span>
        <span class="text-[var(--ink-2)]"> {{ speedWork.nextUp }}</span>
      </p>
    </section>

    <!-- Accessories: one table, grouped by job -->
    <section v-if="workingWeights.length" class="mt-6">
      <h3 class="text-xs font-medium tracking-wide text-[var(--ink-2)] uppercase">Accessories</h3>
      <table class="mt-2 w-full text-left text-sm">
        <thead class="text-xs text-[var(--ink-muted)]">
          <tr>
            <th class="pb-1 pr-4 font-normal">Exercise</th>
            <th class="pb-1 pr-4 font-normal">Weight</th>
            <th class="pb-1 pr-4 font-normal">Sets × reps</th>
            <th class="pb-1 font-normal"><span class="sr-only">Status</span></th>
          </tr>
        </thead>
        <tbody v-for="group in groups" :key="group.name">
          <tr v-if="group.name">
            <td colspan="4" class="pt-4 pb-1 text-[11px] font-medium tracking-wide text-[var(--ink-muted)] uppercase">
              {{ group.name }}
            </td>
          </tr>
          <tr v-for="row in group.rows" :key="row.exercise" class="border-t border-[var(--border)]">
            <td class="py-1.5 pr-4">{{ row.exercise }}</td>
            <td class="py-1.5 pr-4 font-medium whitespace-nowrap tabular-nums">{{ row.weight }}</td>
            <td class="py-1.5 pr-4 whitespace-nowrap text-[var(--ink-2)] tabular-nums">{{ row.reps }}</td>
            <td class="py-1.5 text-right whitespace-nowrap">
              <span v-if="row.estimate"
                class="rounded-[4px] border border-[var(--border)] px-1.5 py-px text-[10px] tracking-wide text-[var(--ink-muted)] uppercase"
                title="Estimate — never logged; adjust to feel">
                est
              </span>
              <span v-else-if="row.basis" class="text-xs text-[var(--ink-muted)]">{{ row.basis }}</span>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="focus" class="mt-4 rounded-lg bg-[var(--series-wash)] px-3 py-2 text-sm">
        <span class="font-medium">Right now:</span> {{ focus }}
      </p>
    </section>

    <!-- Logged sets — the real numbers behind the weights above -->
    <details v-if="actuals.length" class="mt-4">
      <summary class="cursor-pointer text-xs text-[var(--ink-muted)]">Logged sets ({{ actuals.length }})</summary>
      <table class="mt-2 w-full text-left text-sm">
        <tbody>
          <tr v-for="actual in actuals" :key="`${actual.date}-${actual.exercise}`" class="border-t border-[var(--border)]">
            <td class="py-1 pr-4 whitespace-nowrap">{{ shortDate(actual.date) }}</td>
            <td class="py-1 pr-4">{{ actual.exercise }}</td>
            <td class="py-1 pr-4 tabular-nums">{{ actual.load }}</td>
            <td class="py-1 text-[var(--ink-2)]">{{ actual.notes }}</td>
          </tr>
        </tbody>
      </table>
    </details>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { AccessoryActual, SpeedWork, WorkingWeight } from '../../types';
import { shortDate } from '../format';

export default {
  name: 'AccessoryWeights',
  props: {
    workingWeights: { type: Array as PropType<WorkingWeight[]>, required: true },
    speedWork: { type: Object as PropType<SpeedWork>, required: true },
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
  methods: { shortDate },
};
</script>
