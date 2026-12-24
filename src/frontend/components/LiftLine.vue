<template>
  <g :opacity="style.opacity">
    <!-- a PR stands until it's beaten, so the last one carries on to today -->
    <line v-if="look !== 'gray'" :x1="line.last.x" :x2="end" :y1="line.last.y" :y2="line.last.y" :stroke="stroke" stroke-width="1.5" stroke-dasharray="2 4" />
    <path :d="line.path" fill="none" :stroke="stroke" :stroke-width="style.width" stroke-linejoin="round" stroke-linecap="round" />
    <circle v-for="mark in line.marks" :key="mark.point.date" :cx="mark.x" :cy="mark.y" :r="style.dot" :stroke-width="style.ring"
      :fill="mark.point.hollow ? 'var(--surface)' : stroke" :stroke="mark.point.hollow ? stroke : 'var(--surface)'" />
  </g>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Mark } from '../chart';

export interface Line {
  lift: string;
  name: string;
  /** Empty for the gray ones */
  color: string;
  marks: Mark[];
  last: Mark;
  path: string;
}

const LOOKS = {
  gray: { width: 1.25, dot: 3, ring: 1.25, opacity: 0.7 },
  main: { width: 2, dot: 4, ring: 2, opacity: 1 },
  picked: { width: 2.5, dot: 4, ring: 2, opacity: 1 },
};

/** One lift on the all-lifts chart */
export default {
  name: 'LiftLine',
  props: {
    line: { type: Object as PropType<Line>, required: true },
    look: { type: String as PropType<keyof typeof LOOKS>, required: true },
    /** Where today is, across the chart */
    end: { type: Number, required: true },
  },
  computed: {
    style() {
      return LOOKS[this.look];
    },
    stroke(): string {
      return this.line.color || (this.look === 'picked' ? 'var(--ink)' : 'var(--ink-muted)');
    },
  },
};
</script>
