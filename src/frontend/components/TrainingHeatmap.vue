<template>
  <div class="card">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <h2 class="font-semibold">Training days</h2>
      <p class="text-xs text-[var(--ink-2)] sm:text-sm">{{ hint }}</p>
    </div>

    <!-- the padding leaves room for the selected day's ring -->
    <div ref="scroller" class="mt-2 overflow-x-auto p-1">
      <div class="flex w-max gap-1">
        <!-- day-of-week rail, in place while the weeks slide under it -->
        <div class="sticky -left-1 z-10 -ml-1 grid grid-rows-7 gap-1 self-start bg-[var(--surface)] pr-1 pl-1 text-[10px] text-[var(--ink-muted)]">
          <span v-for="(day, i) in dayNames" :key="i" class="flex h-6 items-center">{{ day }}</span>
        </div>

        <!-- one column per week -->
        <div v-for="week in weeks" :key="week.monday" class="grid grid-rows-7 gap-1">
          <div v-for="cell in week.days" :key="cell.date"
            class="h-6 w-6 rounded-[4px]"
            :class="[
              cell.session ? 'cursor-pointer' : 'border border-[var(--grid)]',
              cell.session && cell.date === selected && 'ring-2 ring-[var(--ink)] ring-offset-1 ring-offset-[var(--surface)]',
            ]"
            :style="cellStyle(cell)"
            :data-date="cell.date"
            :role="cell.session ? 'button' : undefined"
            :aria-label="cell.session ? `${shortDate(cell.date)}: ${cell.session.title}` : undefined"
            :aria-pressed="cell.session ? cell.date === selected : undefined"
            :tabindex="cell.session ? 0 : undefined"
            @click="select(cell)"
            @keydown.enter="select(cell)"
            @keydown.space.prevent="select(cell)"
            @pointerenter="showTip(cell, $event)"
            @focus="showTip(cell, $event)"
            @pointerleave="hideTip"
            @blur="hideTip" />
          <span class="h-4 w-0 text-[10px] whitespace-nowrap text-[var(--ink-muted)]">{{ week.month }}</span>
        </div>
        <!-- keeps the last week's selection ring clear of the scroll edge -->
        <span class="w-1 shrink-0" />
      </div>
    </div>

    <!-- tooltip: session title leads. Fixed + teleported so the heatmap's
         horizontal scroller can't clip it. -->
    <Teleport to="body">
      <div v-if="hoveredCell?.session" ref="tip" :style="tipStyle"
        class="pointer-events-none fixed z-50 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-sm">
        <p class="text-sm font-semibold whitespace-nowrap">{{ hoveredCell.session.title }}</p>
        <p class="text-xs whitespace-nowrap text-[var(--ink-2)]">
          {{ shortDate(hoveredCell.date) }}{{ hoveredCell.session.planned ? ' · planned' : '' }}
        </p>
        <p v-for="pr in hoveredCell.session.prs" :key="`${pr.lift}-${load(pr)}`" class="text-xs font-medium whitespace-nowrap text-[var(--good)]">
          PR — {{ pr.lift }} {{ load(pr) }}
        </p>
      </div>
    </Teleport>

    <!-- legend: identity never rides on color alone -->
    <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--ink-2)]">
      <span v-for="item in legend" :key="item.label" class="flex items-center gap-1.5">
        <span class="h-3 w-3 rounded-[3px]" :style="item.style" />
        {{ item.label }}
      </span>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Session } from '../../types';
import { load, shortDate } from '../format';
import { typeColor } from '../sessionType';

interface Cell {
  date: string;
  session: Session | null;
}

/** Local-noon Date from an ISO day string (avoids UTC off-by-one). */
const toDate = (iso: string) => new Date(`${iso}T12:00:00`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);

export default {
  name: 'TrainingHeatmap',
  props: {
    sessions: { type: Array as PropType<Session[]>, required: true },
    /** Day open in the workout viewer */
    selected: { type: String, default: '' },
    /** With no day open, the day to have in view at first; the newest week without one */
    startAt: { type: String, default: '' },
    /** What picking a day does */
    hint: { type: String, required: true },
  },
  emits: { select: (_date: string) => true },
  data: () => ({
    hoveredCell: null as Cell | null,
    tipStyle: { left: '0px', top: '0px', visibility: 'hidden' } as Record<string, string>,
    dayNames: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  }),
  computed: {
    byDate(): Map<string, Session> {
      return new Map(this.sessions.map(s => [s.date, s]));
    },
    weeks(): { monday: string; month: string; days: Cell[] }[] {
      const first = this.sessions[0];
      const last = this.sessions[this.sessions.length - 1];
      if (!first || !last) return [];

      // Walk Monday to Monday across the full logged range
      const cursor = toDate(first.date);
      cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7));
      const end = toDate(last.date);

      const weeks: { monday: string; month: string; days: Cell[] }[] = [];
      while (cursor <= end) {
        const days: Cell[] = [];
        const monday = toIso(cursor);
        for (let i = 0; i < 7; i++) {
          const date = toIso(cursor);
          days.push({ date, session: this.byDate.get(date) ?? null });
          cursor.setDate(cursor.getDate() + 1);
        }
        // Like GitHub's chart: a month is named once, under the week it starts in
        const named = days.find(d => d.date.endsWith('-01'))?.date ?? (weeks.length ? '' : monday);
        weeks.push({ monday, month: shortDate(named).split(' ')[0]!, days });
      }
      return weeks;
    },
    legend() {
      return [
        { label: 'Max effort', style: { background: typeColor.ME } },
        { label: 'Dynamic effort', style: { background: typeColor.DE } },
        { label: 'Light / bands', style: { background: typeColor.accessory } },
        { label: 'Rest', style: { background: typeColor.rest } },
        { label: 'Planned', style: { background: typeColor.DE, opacity: '0.45' } },
      ];
    },
  },
  watch: {
    selected: 'revealSelected',
  },
  mounted() {
    this.revealSelected();
  },
  methods: {
    shortDate,
    load,
    select(cell: Cell) {
      if (cell.session) this.$emit('select', cell.date);
    },
    /** Keep the open day in view on narrow screens, or where to start with none open. Sideways only. */
    revealSelected() {
      const scroller = this.$refs.scroller as HTMLElement | undefined;
      if (!scroller) return;
      if (!this.selected) scroller.scrollLeft = scroller.scrollWidth;
      const cell = scroller.querySelector(`[data-date="${this.selected || this.startAt}"]`);
      if (!cell) return;
      const box = scroller.getBoundingClientRect();
      const { left, right } = cell.getBoundingClientRect();
      if (left < box.left || right > box.right) {
        scroller.scrollLeft += (left + right) / 2 - (box.left + box.right) / 2;
      }
    },
    /** Anchor the tooltip above the hovered cell, nudged clear of the viewport edges. */
    showTip(cell: Cell, event: Event) {
      if (!cell.session) return;
      this.hoveredCell = cell;
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      this.tipStyle = { left: '0px', top: '0px', visibility: 'hidden' };
      this.$nextTick(() => {
        const tip = this.$refs.tip as HTMLElement | undefined;
        if (!tip) return;
        const { width, height } = tip.getBoundingClientRect();
        const margin = 8;
        const left = Math.min(
          Math.max(margin, rect.left + rect.width / 2 - width / 2),
          window.innerWidth - width - margin,
        );
        // Flip below the cell when there isn't room above.
        const above = rect.top - height - margin;
        const top = above >= margin ? above : rect.bottom + margin;
        this.tipStyle = { left: `${left}px`, top: `${top}px`, visibility: 'visible' };
      });
    },
    hideTip() {
      this.hoveredCell = null;
    },
    cellStyle(cell: Cell): Record<string, string> {
      if (!cell.session) return {};
      return {
        background: typeColor[cell.session.type],
        opacity: cell.session.planned ? '0.45' : '1',
      };
    },
  },
};
</script>
