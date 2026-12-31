<template>
  <!-- slides sideways on phones, wraps where there's room -->
  <div ref="row" class="flex gap-1.5 overflow-x-auto [scrollbar-width:none] sm:flex-wrap" role="group" :aria-label="label">
    <button v-for="chip in chips" :key="chip.id" type="button" :aria-pressed="chip.id === selected"
      class="h-9 shrink-0 rounded-full border px-3 text-sm whitespace-nowrap"
      :class="chip.id === selected
        ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--surface)]'
        : 'border-[var(--border)] text-[var(--ink-2)] hover:text-[var(--ink)]'"
      @click="$emit('select', chip.id)">
      {{ chip.label }}
    </button>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';

export interface Chip {
  id: string;
  label: string;
}

export default {
  name: 'ChipRow',
  props: {
    chips: { type: Array as PropType<Chip[]>, required: true },
    selected: { type: String, required: true },
    label: { type: String, required: true },
  },
  emits: { select: (_id: string) => true },
  /** A chip that starts out past the edge of a small phone slides just into view */
  mounted() {
    const row = this.$refs.row as HTMLElement;
    const chip = row.querySelector<HTMLElement>('[aria-pressed=true]');
    if (chip) row.scrollLeft = Math.max(0, chip.offsetLeft - row.offsetLeft + chip.clientWidth + 8 - row.clientWidth);
  },
  watch: {
    /** Keep the selected chip in view, sideways only */
    selected: {
      flush: 'post',
      handler() {
        const row = this.$refs.row as HTMLElement | undefined;
        const chip = row?.querySelector<HTMLElement>('[aria-pressed=true]');
        if (row && chip) row.scrollLeft = chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.clientWidth) / 2;
      },
    },
  },
};
</script>
