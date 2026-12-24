<template>
  <div class="space-y-4 sm:space-y-6">
    <CurrentPrs :prs="dashboard.prs" />
    <SpeedWorkCard v-if="dashboard.speedWork.lifts.length" :speed-work="dashboard.speedWork" />
    <AccessoryWeights :working-weights="dashboard.workingWeights" :focus="dashboard.accessoryFocus"
      :actuals="dashboard.accessoryActuals" />
    <PrHistory :history="dashboard.prHistory" />
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Dashboard } from '../../types';
import AccessoryWeights from '../components/AccessoryWeights.vue';
import CurrentPrs from '../components/CurrentPrs.vue';
import PrHistory from '../components/PrHistory.vue';
import SpeedWorkCard from '../components/SpeedWorkCard.vue';

export default {
  name: 'StrengthView',
  components: { AccessoryWeights, CurrentPrs, PrHistory, SpeedWorkCard },
  props: {
    dashboard: { type: Object as PropType<Dashboard>, required: true },
  },
};
</script>
