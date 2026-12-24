<template>
  <div ref="frame" class="relative">
    <svg :viewBox="`0 0 ${width} ${height}`" class="w-full" role="img" :aria-label="label">
      <!-- gridlines + y ticks -->
      <g v-for="tick in yAxis.ticks" :key="tick">
        <line :x1="margin.l" :x2="width - margin.r" :y1="y(tick)" :y2="y(tick)" stroke="var(--grid)" stroke-width="1" />
        <text :x="margin.l - 8" :y="y(tick) + 3" text-anchor="end" class="fill-[var(--ink-muted)] text-[10px]">
          {{ tick }}
        </text>
      </g>

      <!-- goal line -->
      <template v-if="goal !== undefined">
        <line :x1="margin.l" :x2="width - margin.r" :y1="y(goal)" :y2="y(goal)" stroke="var(--axis)" stroke-width="1" />
        <text :x="width - margin.r + 6" :y="y(goal) + 3" class="fill-[var(--ink-muted)] text-[10px]">
          {{ goal }} goal
        </text>
      </template>

      <!-- month ticks -->
      <text v-for="tick in xTicks" :key="tick.label" :x="tick.x" :y="height - 8" text-anchor="middle" class="fill-[var(--ink-muted)] text-[10px]">
        {{ tick.label }}
      </text>

      <!-- area wash + line -->
      <path :d="areaPath" fill="var(--series-wash)" />
      <path :d="linePath" fill="none" stroke="var(--series)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />

      <!-- logged-range whiskers (e.g. "155–160") -->
      <line v-for="pt in marks.filter(p => p.point.min !== undefined)" :key="'w' + pt.point.date"
        :x1="pt.x" :x2="pt.x" :y1="y(pt.point.min!)" :y2="y(pt.point.max!)"
        stroke="var(--series)" stroke-width="2" opacity="0.4" />

      <!-- dots with a surface ring; hollow ones are set apart by the caller -->
      <circle v-for="pt in marks" :key="pt.point.date" :cx="pt.x" :cy="pt.y" r="4"
        :fill="pt.point.hollow ? 'var(--surface)' : 'var(--series)'"
        :stroke="pt.point.hollow ? 'var(--series)' : 'var(--surface)'" stroke-width="2" />

      <!-- direct label on the latest point -->
      <text v-if="last" :x="last.x + 8" :y="last.y - 8" class="fill-[var(--ink)] text-[12px] font-semibold">
        {{ last.point.value }}
      </text>

      <!-- crosshair -->
      <line v-if="hovered" :x1="hovered.x" :x2="hovered.x" :y1="margin.t" :y2="height - margin.b"
        stroke="var(--axis)" stroke-width="1" />

      <!-- hover capture -->
      <rect :x="margin.l" :y="margin.t" :width="width - margin.l - margin.r" :height="height - margin.t - margin.b"
        fill="transparent" @pointermove="onMove" @pointerleave="hoverIndex = null" />
    </svg>

    <!-- tooltip: value leads, context follows -->
    <div v-if="hovered" class="pointer-events-none absolute z-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-sm"
      :style="tooltipStyle">
      <p class="text-sm font-semibold">{{ hovered.point.title }}</p>
      <p class="text-xs text-[var(--ink-2)]">{{ hovered.point.when }}</p>
      <p v-if="hovered.point.notes" class="mt-1 max-w-56 text-xs text-[var(--ink-muted)]">
        {{ hovered.point.notes }}
      </p>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { linePath, monthTicks, yScale, type ChartPoint, type Mark } from '../chart';

/** One series over time, with a crosshair tooltip */
export default {
  name: 'LineChart',
  props: {
    /** Oldest first */
    points: { type: Array as PropType<ChartPoint[]>, required: true },
    /** What the chart shows, for screen readers */
    label: { type: String, required: true },
    goal: { type: Number, default: undefined },
  },
  data: () => ({
    /** Tracks the card's real width, so labels stay readable on phones */
    width: 640,
    height: 280,
    observer: null as ResizeObserver | null,
    margin: { l: 40, r: 64, t: 16, b: 32 },
    hoverIndex: null as number | null,
  }),
  computed: {
    times(): number[] {
      return this.points.map(p => new Date(p.date).getTime());
    },
    yAxis() {
      const values = this.points.flatMap(p => [p.min ?? p.value, p.max ?? p.value]);
      return yScale(this.goal === undefined ? values : [...values, this.goal]);
    },
    marks(): Mark[] {
      return this.points.map((point, i) => ({
        x: this.x(this.times[i] ?? 0),
        y: this.y(point.value),
        point,
      }));
    },
    last() {
      return this.marks[this.marks.length - 1] ?? null;
    },
    hovered() {
      return this.hoverIndex === null ? null : (this.marks[this.hoverIndex] ?? null);
    },
    linePath(): string {
      return linePath(this.marks);
    },
    /** One wash per unbroken stretch of line */
    areaPath(): string {
      const base = this.height - this.margin.b;
      const runs: Mark[][] = [];
      for (const mark of this.marks) {
        if (mark.point.gap || !runs.length) runs.push([]);
        runs[runs.length - 1]!.push(mark);
      }
      return runs
        .map(run => `M${run[0]!.x},${base} ${run.map(m => `L${m.x},${m.y}`).join(' ')} L${run[run.length - 1]!.x},${base} Z`)
        .join(' ');
    },
    xTicks(): { x: number; label: string }[] {
      const [start, end] = [this.times[0], this.times[this.times.length - 1]];
      if (start === undefined || end === undefined) return [];
      return monthTicks(start, end, this.width < 480 ? 2 : 1).map(t => ({ x: this.x(t.time), label: t.label }));
    },
    tooltipStyle(): Record<string, string> {
      if (!this.hovered) return {};
      const flip = this.hovered.y < 90; // near the top — open downward
      return {
        // far enough from both ends for the widest note
        left: `${Math.min(Math.max(this.hovered.x, 124), this.width - 124)}px`,
        top: `${this.hovered.y}px`,
        transform: flip ? 'translate(-50%, 14px)' : 'translate(-50%, calc(-100% - 14px))',
      };
    },
  },
  mounted() {
    const frame = this.$refs.frame as HTMLElement;
    this.observer = new ResizeObserver(() => {
      if (frame.clientWidth) this.width = frame.clientWidth;
    });
    this.observer.observe(frame);
  },
  beforeUnmount() {
    this.observer?.disconnect();
  },
  methods: {
    x(time: number): number {
      const [start, end] = [this.times[0] ?? 0, this.times[this.times.length - 1] ?? 1];
      const span = end - start || 1;
      return this.margin.l + ((time - start) / span) * (this.width - this.margin.l - this.margin.r);
    },
    y(value: number): number {
      const { min, max } = this.yAxis;
      const inner = this.height - this.margin.t - this.margin.b;
      return this.margin.t + (1 - (value - min) / (max - min)) * inner;
    },
    /** Crosshair snaps to the nearest data point by x. */
    onMove(event: PointerEvent): void {
      const svg = (event.currentTarget as SVGRectElement).ownerSVGElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const pointerX = ((event.clientX - rect.left) / rect.width) * this.width;
      let nearest = 0;
      this.marks.forEach((p, i) => {
        const current = this.marks[nearest];
        if (current && Math.abs(p.x - pointerX) < Math.abs(current.x - pointerX)) nearest = i;
      });
      this.hoverIndex = nearest;
    },
  },
};
</script>
