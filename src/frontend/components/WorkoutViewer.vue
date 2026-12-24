<template>
  <div id="workout" class="card scroll-mt-4 sm:scroll-mt-20">
    <p v-if="!session" class="text-sm text-[var(--ink-muted)]">No workouts logged yet.</p>

    <template v-else>
      <div class="flex items-center justify-between gap-4">
        <p class="text-sm text-[var(--ink-2)]">{{ relativeDate(session.date) }}</p>
        <div class="flex items-center gap-2">
          <button v-if="latest && date !== latest.date" type="button"
            class="h-11 px-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-2)]" @click="open(latest)">
            Latest
          </button>
          <button type="button" :class="stepClass" :disabled="!previous" aria-label="Previous workout"
            title="Previous (←)" @click="open(previous)">
            ←
          </button>
          <button type="button" :class="stepClass" :disabled="!next" aria-label="Next workout" title="Next (→)"
            @click="open(next)">
            →
          </button>
        </div>
      </div>

      <div class="mt-1" aria-live="polite">
        <h2 class="text-xl font-semibold">{{ session.title }}</h2>
        <SessionMeta class="mt-1.5" :session="session" />
      </div>

      <SessionBlocks class="mt-3" :session="session" />

      <label class="mt-4 flex w-fit items-center gap-2 text-xs text-[var(--ink-muted)]">
        <input v-model="withRest" type="checkbox" class="accent-[var(--series)] [color-scheme:light_dark]" />
        Include rest days when flipping
      </label>
    </template>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Session } from '../../types';
import { relativeDate } from '../format';
import { latestWorkout } from '../sessionType';
import SessionBlocks from './SessionBlocks.vue';
import SessionMeta from './SessionMeta.vue';

export default {
  name: 'WorkoutViewer',
  components: { SessionBlocks, SessionMeta },
  props: {
    /** Every logged day, oldest first */
    sessions: { type: Array as PropType<Session[]>, required: true },
    /** The open day — v-model:date, so the heatmap can drive it too */
    date: { type: String, required: true },
  },
  emits: { 'update:date': (_date: string) => true },
  data: () => ({
    withRest: false,
    stepClass:
      'h-11 w-11 rounded-lg border border-[var(--border)] text-[var(--ink-2)] enabled:hover:text-[var(--ink)] disabled:opacity-30',
  }),
  computed: {
    session(): Session | undefined {
      return this.sessions.find(s => s.date === this.date);
    },
    latest(): Session | undefined {
      return latestWorkout(this.sessions);
    },
    /** Days the arrows stop at; a rest day opened from the heatmap still steps to its neighbours */
    stops(): Session[] {
      return this.withRest ? this.sessions : this.sessions.filter(s => s.type !== 'rest');
    },
    previous(): Session | undefined {
      return this.stops.findLast(s => s.date < this.date);
    },
    next(): Session | undefined {
      return this.stops.find(s => s.date > this.date);
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onKey);
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKey);
  },
  methods: {
    relativeDate,
    open(session: Session | undefined) {
      if (session) this.$emit('update:date', session.date);
    },
    /** Arrow keys flip days. The tabs are plain links, so they never want these keys. */
    onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowLeft') this.open(this.previous);
      else if (event.key === 'ArrowRight') this.open(this.next);
    },
  },
};
</script>
