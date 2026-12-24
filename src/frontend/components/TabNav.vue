<template>
  <!-- a bar within thumb's reach on phones, a sticky header on wider screens -->
  <nav aria-label="Sections"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] sm:sticky sm:top-0 sm:bottom-auto sm:border-t-0 sm:border-b sm:pb-0">
    <div class="mx-auto flex max-w-5xl items-center justify-between sm:px-6">
      <span class="hidden text-sm font-semibold sm:block">Fitness Dashboard</span>
      <ul class="grid w-full grid-cols-4 sm:flex sm:w-auto sm:gap-1">
        <li v-for="tab in tabs" :key="tab.id">
          <a :href="hashFor(tab.id)" :aria-current="tab.id === current ? 'page' : undefined"
            @click.exact="onClick(tab.id, $event)"
            class="flex h-14 flex-col items-center justify-center gap-1 text-[11px] outline-offset-[-3px] sm:h-12 sm:flex-row sm:border-b-2 sm:px-4 sm:text-sm"
            :class="tab.id === current
              ? 'font-semibold text-[var(--series)] sm:border-[var(--series)] sm:text-[var(--ink)]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)] sm:border-transparent'">
            <svg viewBox="0 0 24 24" class="h-5 w-5 sm:hidden" fill="none" stroke="currentColor" stroke-width="1.8"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="icons[tab.id]" />
            </svg>
            {{ tab.label }}
          </a>
        </li>
      </ul>
    </div>
  </nav>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { hashFor, tabs, type TabId } from '../route';

export default {
  name: 'TabNav',
  props: {
    current: { type: String as PropType<TabId>, required: true },
  },
  emits: ['home'],
  data: () => ({
    tabs,
    icons: {
      home: 'M4 11l8-7l8 7v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z',
      workouts: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M4 10h16M8 3v4M16 3v4',
      strength: 'M7 6.5v11M3.5 9v6M17 6.5v11M20.5 9v6M7 12h10',
      body: 'M12 3.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7M5 20.5c0-4 3-6.5 7-6.5s7 2.5 7 6.5',
    } satisfies Record<TabId, string>,
  }),
  methods: {
    hashFor,
    /** Tapping Home on Home goes back up, past a long history, and keeps the history that's open */
    onClick(tab: TabId, event: MouseEvent) {
      if (tab !== 'home' || this.current !== 'home') return;
      event.preventDefault();
      this.$emit('home');
    },
  },
};
</script>
