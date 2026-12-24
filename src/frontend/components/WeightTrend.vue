<template>
  <!-- a sketch of the Body tab's chart; the numbers beside it carry the meaning -->
  <svg v-if="points.length > 1" :viewBox="`0 0 ${width} ${height}`" class="w-full" aria-hidden="true">
    <line x1="0" :x2="width" :y1="goalY" :y2="goalY" stroke="var(--ink-muted)" stroke-width="1" stroke-dasharray="3 3" />
    <polyline :points="points.map(p => p.join(',')).join(' ')" fill="none" stroke="var(--series)" stroke-width="2"
      stroke-linejoin="round" stroke-linecap="round" />
    <circle :cx="points[points.length - 1]![0]" :cy="points[points.length - 1]![1]" r="3" fill="var(--series)" />
  </svg>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { WeightEntry } from '../../types';

export default {
  name: 'WeightTrend',
  props: {
    entries: { type: Array as PropType<WeightEntry[]>, required: true },
    goal: { type: Number, required: true },
  },
  data: () => ({ width: 140, height: 28, pad: 4 }),
  computed: {
    range(): { min: number; max: number } {
      const values = [...this.entries.map(e => e.weight), this.goal];
      return { min: Math.min(...values), max: Math.max(...values) };
    },
    points(): [number, number][] {
      const at = this.entries.map(e => Date.parse(e.date));
      const [start = 0, end = 0] = [at[0], at[at.length - 1]];
      return this.entries.map((e, i) => [
        this.pad + ((at[i]! - start) / (end - start || 1)) * (this.width - this.pad * 2),
        this.y(e.weight),
      ]);
    },
    goalY(): number {
      return this.y(this.goal);
    },
  },
  methods: {
    y(value: number): number {
      const { min, max } = this.range;
      return this.pad + (1 - (value - min) / (max - min || 1)) * (this.height - this.pad * 2);
    },
  },
};
</script>
