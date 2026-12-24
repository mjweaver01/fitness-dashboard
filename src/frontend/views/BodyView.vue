<template>
  <div class="space-y-4 sm:space-y-6">
    <WeightChart :entries="dashboard.weights" :goal="dashboard.goal" />
    <MealTable v-if="mealsCurrent" :meals="dashboard.meals" />
    <MeasurementTable :measurements="dashboard.measurements" />
    <InjuryLog :cautions="dashboard.cautions" :incidents="dashboard.incidents" />
    <MealTable v-if="!mealsCurrent && dashboard.meals.length" :meals="dashboard.meals" folded />
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Dashboard } from '../../types';
import { daysBetween } from '../../shared/date';
import InjuryLog from '../components/InjuryLog.vue';
import MealTable from '../components/MealTable.vue';
import MeasurementTable from '../components/MeasurementTable.vue';
import WeightChart from '../components/WeightChart.vue';

export default {
  name: 'BodyView',
  components: { InjuryLog, MealTable, MeasurementTable, WeightChart },
  props: {
    dashboard: { type: Object as PropType<Dashboard>, required: true },
    today: { type: String, required: true },
  },
  computed: {
    /** Meals sit near the top while they're being logged, and fold away at the bottom after two quiet weeks. */
    mealsCurrent(): boolean {
      const last = this.dashboard.meals[this.dashboard.meals.length - 1];
      return Boolean(last) && daysBetween(last!.date, this.today) <= 14;
    },
  },
};
</script>
