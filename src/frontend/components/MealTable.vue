<template>
  <component :is="folded ? 'details' : 'div'" class="card">
    <summary v-if="folded" class="cursor-pointer">
      <h2 class="inline font-semibold">Meals</h2>
      <span class="ml-2 text-sm text-[var(--ink-2)]">Last logged {{ lastDate }}</span>
    </summary>
    <h2 v-else class="font-semibold">Meals</h2>
    <p class="text-sm text-[var(--ink-2)]" :class="{ 'mt-3': folded }">Last {{ recent.length }} logged days</p>

    <table class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="text-xs text-[var(--ink-2)]">
          <th class="py-1.5 pr-2 font-medium">Date</th>
          <th class="py-1.5 pr-2 font-medium">Training</th>
          <th class="py-1.5 pr-2 font-medium">Calories</th>
          <th class="py-1.5 pr-2 font-medium">Protein</th>
          <th class="py-1.5 pr-2 font-medium">Goals</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="meal in recent" :key="meal.date" class="border-t border-[var(--border)]">
          <td class="py-1.5 pr-2 sm:pr-4 whitespace-nowrap">{{ dayLabel(meal.date) }}</td>
          <td class="py-1.5 pr-2 sm:pr-4 text-[var(--ink-2)]">{{ meal.trainingDay ? 'Yes' : 'Rest' }}</td>
          <td class="py-1.5 pr-2 sm:pr-4 tabular-nums">{{ meal.calories }}</td>
          <td class="py-1.5 pr-2 sm:pr-4 tabular-nums">{{ meal.protein }}</td>
          <td class="py-1.5 font-medium" :class="meal.met ? 'text-[var(--good)]' : 'text-[var(--ink-muted)]'">
            {{ meal.met ? '✓ met' : '—' }}
          </td>
        </tr>
      </tbody>
    </table>
  </component>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { MealDay } from '../../types';
import { dayLabel } from '../format';

export default {
  name: 'MealTable',
  props: {
    meals: { type: Array as PropType<MealDay[]>, required: true },
    /** Start closed, showing just the last logged date */
    folded: { type: Boolean, default: false },
  },
  computed: {
    lastDate(): string {
      return dayLabel(this.recent[0]?.date ?? '');
    },
    recent(): MealDay[] {
      return [...this.meals].reverse().slice(0, 14);
    },
  },
  methods: { dayLabel },
};
</script>
