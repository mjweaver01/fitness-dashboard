<template>
  <div class="space-y-4 sm:space-y-6">
    <section class="grid grid-cols-3 gap-3 sm:gap-6" aria-label="Main lifts">
      <StatTile v-for="main in mains" :key="main.label" :label="main.label" :value="load(main.pr)"
        :sub="dayLabel(main.pr.date)" />
    </section>

    <section v-if="groups.length" class="card">
      <h2 class="font-semibold">Other lifts</h2>
      <p class="text-sm text-[var(--ink-2)]">Current PRs. Bars compare each one with the main lift.</p>

      <div class="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <div v-for="group in groups" :key="group.name">
          <h3 class="text-xs font-medium tracking-wide text-[var(--ink-2)] uppercase">{{ group.name }}</h3>
          <ul class="mt-1">
            <li v-for="pr in group.prs" :key="pr.lift" class="border-t border-[var(--border)] py-2">
              <div class="flex items-baseline justify-between gap-3 text-sm">
                <span>{{ pr.lift }}</span>
                <span class="font-semibold whitespace-nowrap tabular-nums">{{ load(pr) }}</span>
              </div>
              <div v-if="group.main" class="mt-1 h-1 rounded-full bg-[var(--series)]" :style="{ width: `${Math.min(100, (pr.weight / group.main) * 100)}%` }" />
              <p class="mt-1 text-xs text-[var(--ink-muted)]">
                {{ dayLabel(pr.date) }}<template v-if="pr.detail"> · {{ pr.detail }}</template>
              </p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { PrRecord } from '../../types';
import { dayLabel, load } from '../format';
import StatTile from './StatTile.vue';

/** First match wins, so "Overhead Press" is tested before the other presses. */
const GROUPS: { name: string; test: RegExp; main?: string }[] = [
  { name: 'Squat', test: /squat/i, main: 'Box Squat' },
  { name: 'Deadlift', test: /deadlift/i, main: 'Conventional Deadlift' },
  { name: 'Overhead', test: /overhead|\bohp\b/i },
  { name: 'Bench', test: /bench|press/i, main: 'Bench Press' },
  { name: 'Other', test: /./ },
];
const ORDER = ['Bench', 'Squat', 'Deadlift', 'Overhead', 'Other'];

const MAINS = [
  { label: 'Bench', lift: 'Bench Press' },
  { label: 'Box squat', lift: 'Box Squat' },
  { label: 'Deadlift', lift: 'Conventional Deadlift' },
];

export default {
  name: 'CurrentPrs',
  components: { StatTile },
  props: {
    prs: { type: Array as PropType<PrRecord[]>, required: true },
  },
  computed: {
    mains(): { label: string; pr: PrRecord }[] {
      return MAINS.flatMap(({ label, lift }) => {
        const pr = this.prs.find(p => p.lift === lift);
        return pr ? [{ label, pr }] : [];
      });
    },
    /** Everything but the main lifts, heaviest first, with the main lift's weight to compare against */
    groups(): { name: string; prs: PrRecord[]; main: number }[] {
      return ORDER.map(name => {
        const inGroup = this.prs.filter(pr => GROUPS.find(g => g.test.test(pr.lift))?.name === name);
        const mainLift = GROUPS.find(g => g.name === name)?.main;
        return {
          name,
          main: inGroup.find(pr => pr.lift === mainLift)?.weight ?? 0,
          prs: inGroup.filter(pr => pr.lift !== mainLift).sort((a, b) => b.weight - a.weight),
        };
      }).filter(group => group.prs.length);
    },
  },
  methods: { dayLabel, load },
};
</script>
