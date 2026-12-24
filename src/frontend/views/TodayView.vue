<template>
  <div class="grid items-start gap-4 sm:gap-6 lg:grid-cols-3">
    <section class="card lg:col-span-2">
      <h2 class="font-semibold">Next workout</h2>

      <p v-if="restToday" class="mt-2 text-sm">
        Today is a rest day.
        <span v-if="restNote" class="text-[var(--ink-2)]"><InlineMarkdown :text="restNote" /></span>
      </p>
      <p v-if="overdue" class="mt-2 text-sm text-[var(--ink-2)]">
        {{ overdue.title }} on {{ weekdayDate(overdue.date) }} isn't marked done yet.
        <a :href="hashFor('workouts', overdue.date)" class="link">Open it</a>
      </p>

      <template v-if="next">
        <p class="mt-2 text-sm text-[var(--ink-2)]">{{ relativeDate(next.date, today) }}</p>
        <h3 class="text-xl font-semibold">{{ next.title }}</h3>
        <SessionMeta class="mt-1.5" :session="next" />
        <SessionBlocks class="mt-3" :session="next" fold-notes />
      </template>
      <p v-else class="mt-2 text-sm text-[var(--ink-2)]">No workout is planned yet.</p>

      <div v-if="after.length" class="mt-4 border-t border-[var(--border)] pt-3 text-sm">
        <p v-for="session in after" :key="session.date" class="flex gap-3 py-0.5">
          <span class="shrink-0 text-[var(--ink-2)]">{{ weekdayDate(session.date) }}</span>
          <a :href="hashFor('workouts', session.date)" class="hover:underline">{{ session.title }}</a>
        </p>
      </div>
    </section>

    <div class="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-1">
      <section class="card">
        <h2 class="font-semibold">Last workout</h2>
        <template v-if="last">
          <p class="mt-2 text-sm text-[var(--ink-2)]">{{ relativeDate(last.date, today) }}</p>
          <h3 class="font-semibold">{{ last.title }}</h3>
          <SessionMeta class="mt-1.5" :session="last" />
          <p v-if="lastSummary" class="mt-3 line-clamp-4 text-sm text-[var(--ink-2)]"><InlineMarkdown :text="lastSummary" /></p>
          <a :href="hashFor('workouts', last.date)" class="link mt-3 inline-block text-sm">Open workout</a>
        </template>
        <p v-else class="mt-2 text-sm text-[var(--ink-2)]">Nothing logged yet.</p>
      </section>

      <section class="card">
        <h2 class="font-semibold">Weight</h2>
        <template v-if="weight">
          <p class="mt-2 text-3xl font-semibold">{{ weight.weight }} <span class="text-base font-normal">lbs</span></p>
          <p class="mt-1 text-sm">{{ goalGap(weight.weight, dashboard.goal) }}</p>
          <p v-if="change" class="mt-1 text-sm" :class="change.closer ? 'text-[var(--good)]' : 'text-[var(--ink-2)]'">
            {{ change.text }}
          </p>
          <a :href="hashFor('body')" class="link mt-3 inline-block text-sm">See the chart</a>
        </template>
        <p v-else class="mt-2 text-sm text-[var(--ink-2)]">No weigh-ins yet.</p>
      </section>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Dashboard, Session, WeightEntry } from '../../types';
import InlineMarkdown from '../components/InlineMarkdown';
import SessionBlocks from '../components/SessionBlocks.vue';
import SessionMeta from '../components/SessionMeta.vue';
import { goalGap, relativeDate, weekdayDate, weightChange } from '../format';
import { hashFor } from '../route';
import { latestWorkout } from '../sessionType';

export default {
  name: 'TodayView',
  components: { InlineMarkdown, SessionBlocks, SessionMeta },
  props: {
    dashboard: { type: Object as PropType<Dashboard>, required: true },
    /** ISO day, passed in so a page left open overnight moves on */
    today: { type: String, required: true },
  },
  computed: {
    planned(): Session[] {
      return this.dashboard.sessions.filter(s => s.planned);
    },
    next(): Session | undefined {
      return this.planned.find(s => s.date >= this.today && s.type !== 'rest');
    },
    /** A workout whose day has gone by without being ticked off */
    overdue(): Session | undefined {
      return this.planned.findLast(s => s.date < this.today);
    },
    restToday(): Session | undefined {
      return this.dashboard.sessions.find(s => s.date === this.today && s.type === 'rest');
    },
    restNote(): string {
      const note = this.restToday?.blocks[0];
      return note?.kind === 'text' ? note.text : '';
    },
    /** The rest of the plan, today's rest day aside */
    after(): Session[] {
      const from = this.next?.date ?? this.today;
      return this.planned.filter(s => s.date > from);
    },
    last(): Session | undefined {
      return latestWorkout(this.dashboard.sessions);
    },
    /** The exercises done; for a day without a table, its note */
    lastSummary(): string {
      const blocks = this.last?.blocks ?? [];
      const names = blocks.flatMap(b =>
        b.kind === 'table' ? b.rows.filter(r => !r.skipped).map(r => r.cells[0] ?? '') : []
      );
      if (names.length) return names.join(', ');
      const note = blocks[0];
      return note?.kind === 'text' ? note.text : '';
    },
    weight(): WeightEntry | undefined {
      return this.dashboard.weights[this.dashboard.weights.length - 1];
    },
    change() {
      return weightChange(this.dashboard.weights, this.dashboard.goal);
    },
  },
  methods: { goalGap, hashFor, relativeDate, weekdayDate },
};
</script>
