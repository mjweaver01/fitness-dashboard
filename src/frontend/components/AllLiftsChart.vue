<template>
  <div>
    <!-- the picked lift goes up here, where it can't cover the lines or their names -->
    <p class="flex h-6 items-center gap-2 text-sm whitespace-nowrap text-[var(--ink-2)]" role="status">
      <template v-if="active && activeLine">
        <span class="h-0.5 w-4 shrink-0 rounded-full max-[359px]:hidden" :style="{ background: activeLine.color || 'var(--ink)' }" />
        <span class="font-semibold text-[var(--ink)]">{{ active.name }}</span>
        <span><span class="font-semibold text-[var(--ink)]">{{ active.mark.point.title }}</span> · {{ active.mark.point.when }}</span>
      </template>
      <template v-else>Pick a line to see which lift it is</template>
    </p>
    <div ref="frame" class="mt-2">
      <svg :viewBox="`0 0 ${width} ${height}`" class="w-full cursor-pointer" role="group" aria-label="PRs over time for every lift"
        @pointermove="onMove" @pointerleave="hover = null" @click="onClick">
        <g v-for="tick in yAxis.ticks" :key="tick">
          <line :x1="margin.l" :x2="width - margin.r" :y1="y(tick)" :y2="y(tick)" stroke="var(--grid)" stroke-width="1" />
          <text :x="margin.l - 8" :y="y(tick) + 3" text-anchor="end" class="fill-[var(--ink-muted)] text-[10px]">{{ tick }}</text>
        </g>
        <text v-for="tick in xTicks" :key="tick.x" :x="tick.x" :y="height - 8" text-anchor="middle" class="fill-[var(--ink-muted)] text-[10px]">
          {{ tick.label }}
        </text>

        <!-- gray lifts first, the main three over them, the picked one drawn again on top -->
        <g v-for="line in ranked" :key="line.lift" :data-lift="line.lift" role="button" tabindex="0" :aria-pressed="line.lift === active?.lift"
          :aria-label="`${line.name}, latest PR ${line.last.point.title} on ${line.last.point.when}`" class="outline-none"
          @focus="onFocus($event, line)" @blur="focus = null"
          @keydown.enter.space.prevent="picked = { lift: line.lift, index: line.marks.length - 1 }">
          <LiftLine :line="line" :look="line.color ? 'main' : 'gray'" :end="width - margin.r" />
        </g>
        <LiftLine v-if="activeLine" :line="activeLine" look="picked" :end="width - margin.r" />
        <circle v-if="active" :cx="active.mark.x" :cy="active.mark.y" r="8" fill="none" stroke="var(--ink)" stroke-width="1.5" />

        <!-- the main lifts, named where their lines reach today -->
        <g v-for="tag in tags" :key="tag.name">
          <text :x="width - margin.r + 6" :y="tag.y - 2" class="fill-[var(--ink-2)] text-[11px]">{{ tag.name }}</text>
          <text :x="width - margin.r + 6" :y="tag.y + 12" class="fill-[var(--ink)] text-[12px] font-semibold">{{ tag.value }}</text>
        </g>
      </svg>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { localToday } from '../../shared/date';
import type { PrHistoryEntry } from '../../types';
import { linePath, monthTicks, yScale, type ChartPoint, type Mark } from '../chart';
import { MAINS, prPoints, shortLift } from '../lifts';
import LiftLine, { type Line } from './LiftLine.vue';

/** A lift, and which of its PRs */
interface Pick { lift: string; index: number }

const COLORS = ['var(--series)', 'var(--series-2)', 'var(--series-3)'];

/** How far from a line, in pixels, still counts as picking it */
const REACH = 24;
/** Lines this close together take turns when you tap the same spot again */
const TIE = 8;

/** Distance from p to the stretch between a and b */
function toSegment(p: { x: number; y: number }, a: Mark, b: Mark): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const t = Math.min(Math.max(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0), 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** Every lift's PRs on one chart: the main three in color, the rest gray until picked */
export default {
  name: 'AllLiftsChart',
  components: { LiftLine },
  props: {
    /** Newest first */
    history: { type: Array as PropType<PrHistoryEntry[]>, required: true },
  },
  data: () => ({
    /** Tracks the card's real width, so labels stay readable on phones */
    width: 640,
    height: 360,
    observer: null as ResizeObserver | null,
    margin: { l: 32, r: 62, t: 16, b: 32 },
    picked: null as Pick | null,
    hover: null as Pick | null,
    focus: null as Pick | null,
    /** Where the last tap landed: hovering there doesn't undo it */
    tappedAt: null as { x: number; y: number } | null,
  }),
  computed: {
    lifts(): { lift: string; points: ChartPoint[] }[] {
      return [...new Set(this.history.map(pr => pr.lift))].map(lift => ({
        lift,
        points: prPoints(this.history.filter(pr => pr.lift === lift)),
      }));
    },
    span(): [number, number] {
      const times = this.history.map(pr => new Date(pr.date).getTime());
      return [Math.min(...times), Math.max(...times, new Date(localToday()).getTime())];
    },
    yAxis() {
      return yScale(this.lifts.flatMap(l => l.points.map(p => p.value)));
    },
    xTicks(): { x: number; label: string }[] {
      return monthTicks(...this.span, this.width < 480 ? 2 : 1).map(t => ({ x: this.x(t.time), label: t.label }));
    },
    lines(): Line[] {
      return this.lifts.map(({ lift, points }) => {
        const main = MAINS.findIndex(m => m.lift === lift);
        const marks = points.map(point => ({ x: this.x(new Date(point.date).getTime()), y: this.y(point.value), point }));
        return {
          lift, marks, last: marks[marks.length - 1]!, path: linePath(marks),
          name: MAINS[main]?.label ?? shortLift(lift), color: COLORS[main] ?? '',
        };
      });
    },
    ranked(): Line[] {
      return [...this.lines].sort((a, b) => Number(!!a.color) - Number(!!b.color));
    },
    activeLine(): Line | undefined {
      return this.lines.find(l => l.lift === this.active?.lift);
    },
    active(): { lift: string; name: string; mark: Mark } | null {
      const pick = this.hover ?? this.focus ?? this.picked;
      const line = this.lines.find(l => l.lift === pick?.lift);
      const mark = pick && line?.marks[pick.index];
      return line && mark ? { lift: line.lift, name: line.name, mark } : null;
    },
    /** Names of the main lifts, nudged apart when two PRs are close */
    tags(): { name: string; value: number; y: number }[] {
      const tags = this.lines
        .filter(l => l.color)
        .map(l => ({ name: l.name, value: l.last.point.value, y: l.last.y }))
        .sort((a, b) => a.y - b.y);
      tags.forEach((tag, i) => {
        const above = tags[i - 1];
        if (above) tag.y = Math.max(tag.y, above.y + 30);
      });
      return tags;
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
      const [start, end] = this.span;
      return this.margin.l + ((time - start) / (end - start || 1)) * (this.width - this.margin.l - this.margin.r);
    },
    y(value: number): number {
      const { min, max } = this.yAxis;
      return this.margin.t + (1 - (value - min) / (max - min)) * (this.height - this.margin.t - this.margin.b);
    },
    pointer(event: MouseEvent): { x: number; y: number } {
      const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
      const scale = this.width / rect.width;
      return { x: (event.clientX - rect.left) * scale, y: (event.clientY - rect.top) * scale };
    },
    /** The lifts within reach, nearest first, each with its nearest PR */
    near(p: { x: number; y: number }): (Pick & { away: number })[] {
      return this.lines
        .map(({ lift, marks }) => {
          const dots = marks.map(m => Math.hypot(m.x - p.x, m.y - p.y));
          const joins = marks.slice(1).map((m, i) => (m.point.gap ? Infinity : toSegment(p, marks[i]!, m)));
          return { lift, index: dots.indexOf(Math.min(...dots)), away: Math.min(...dots, ...joins) };
        })
        .filter(l => l.away <= REACH)
        .sort((a, b) => a.away - b.away);
    },
    onMove(event: PointerEvent): void {
      if (event.pointerType !== 'mouse') return;
      const p = this.pointer(event);
      if (this.tappedAt && Math.hypot(p.x - this.tappedAt.x, p.y - this.tappedAt.y) < TIE) return;
      this.tappedAt = null;
      this.hover = this.near(p)[0] ?? null;
    },
    /** Picks the nearest line; the same spot again moves on to the next one there, then clears */
    onClick(event: MouseEvent): void {
      const p = this.pointer(event);
      const near = this.near(p);
      const close = near.filter(l => l.away <= near[0]!.away + TIE);
      const at = this.tappedAt && Math.hypot(p.x - this.tappedAt.x, p.y - this.tappedAt.y) < REACH / 2
        ? close.findIndex(l => l.lift === this.picked?.lift)
        : -1;
      this.picked = close[at + 1] ?? null;
      this.tappedAt = p;
      this.hover = null;
      this.focus = null;
    },
    /** Keyboard only: a tap picks by position instead */
    onFocus(event: FocusEvent, line: Line): void {
      if ((event.currentTarget as Element).matches(':focus-visible')) {
        this.focus = { lift: line.lift, index: line.marks.length - 1 };
      }
    },
  },
};
</script>
