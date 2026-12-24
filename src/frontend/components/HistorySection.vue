<template>
  <section>
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-base font-semibold sm:text-xl">History</h2>
      <!-- links, so each history has its own address, but a tap swaps it in place: Back leaves Home in one step -->
      <nav aria-label="History" class="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
        <a v-for="item in historyTabs" :key="item.id" :href="hashFor('home', item.id)"
          :aria-current="item.id === section ? 'true' : undefined"
          class="flex h-9 items-center rounded-md px-3 text-sm sm:px-4"
          :class="item.id === section ? 'bg-[var(--grid)] font-semibold' : 'text-[var(--ink-2)] hover:text-[var(--ink)]'"
          @click.exact.prevent="$emit('update:section', item.id)">
          {{ item.label }}
        </a>
      </nav>
    </div>

    <div class="mt-2 sm:mt-4">
      <WorkoutHistory v-if="section === 'workouts'" :sessions="dashboard.sessions" :today="today" />
      <LiftHistory v-else-if="section === 'strength'" :history="dashboard.prHistory" />
      <div v-else class="space-y-2.5 sm:space-y-6">
        <WeightChart :entries="dashboard.weights" :goal="dashboard.goal" expanded />
        <MeasurementTable v-if="dashboard.measurements.length" :measurements="dashboard.measurements" />
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Dashboard } from '../../types';
import { hashFor, historyTabs, type HistoryId } from '../route';
import LiftHistory from './LiftHistory.vue';
import MeasurementTable from './MeasurementTable.vue';
import WeightChart from './WeightChart.vue';
import WorkoutHistory from './WorkoutHistory.vue';

export default {
  name: 'HistorySection',
  components: { LiftHistory, MeasurementTable, WeightChart, WorkoutHistory },
  props: {
    dashboard: { type: Object as PropType<Dashboard>, required: true },
    today: { type: String, required: true },
    /** Which history is open, v-model:section, kept in the address */
    section: { type: String as PropType<HistoryId>, required: true },
  },
  emits: { 'update:section': (_section: HistoryId) => true },
  data: () => ({ historyTabs }),
  methods: { hashFor },
};
</script>
