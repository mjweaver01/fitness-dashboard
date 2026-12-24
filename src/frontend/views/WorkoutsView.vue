<template>
  <div class="space-y-4 sm:space-y-6">
    <TrainingHeatmap :sessions="sessions" :selected="date" hint="Pick a day to open it below" @select="pick" />
    <WorkoutViewer ref="viewer" :sessions="sessions" :date="date" @update:date="$emit('update:date', $event)" />
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Session } from '../../types';
import TrainingHeatmap from '../components/TrainingHeatmap.vue';
import WorkoutViewer from '../components/WorkoutViewer.vue';

export default {
  name: 'WorkoutsView',
  components: { TrainingHeatmap, WorkoutViewer },
  props: {
    sessions: { type: Array as PropType<Session[]>, required: true },
    date: { type: String, required: true },
  },
  emits: { 'update:date': (_date: string) => true },
  methods: {
    /** From the heatmap: open the day, and bring the viewer on screen if it isn't. */
    pick(date: string) {
      this.$emit('update:date', date);
      this.$nextTick(() => {
        const viewer = this.$refs.viewer as InstanceType<typeof WorkoutViewer> | undefined;
        viewer?.$el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    },
  },
};
</script>
