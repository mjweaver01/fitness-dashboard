<template>
  <!-- The cards are sized so a phone's first screen holds them all and the start of the history. Each links to its details. -->
  <div class="grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-6">
    <section class="tile col-span-2 lg:col-span-4">
      <div class="flex items-baseline justify-between gap-3">
        <h2 class="label">Next workout</h2>
        <p v-if="next" class="text-xs text-[var(--ink-2)] sm:text-sm">
          {{ restToday ? `After today's rest · ${weekdayDate(next.date)}` : relativeDate(next.date, today) }}
        </p>
      </div>

      <p v-if="overdue" class="relative z-10 mt-1 text-sm text-[var(--ink-2)]">
        {{ overdue.date === yesterday ? "Yesterday's" : `${weekdayDate(overdue.date)}'s` }} workout isn't marked done.
        <a :href="hashFor('workouts', overdue.date)" class="link">Open it</a>
      </p>
      <p v-if="restToday && !next" class="mt-1 text-sm text-[var(--ink-2)]">Today is a rest day.</p>

      <template v-if="next">
        <h3 class="mt-0.5 text-lg leading-6 font-semibold sm:text-xl">
          <a :href="hashFor('workouts', next.date)" class="cover">{{ next.title }}</a>
        </h3>
        <p v-for="target in nextTargets" :key="target.lift" class="flex items-baseline justify-between gap-3">
          <span class="text-sm text-[var(--ink-2)]">
            {{ target.lift }}<template v-if="target.sets"> · {{ target.sets }}</template>
          </span>
          <span class="shrink-0 font-semibold tabular-nums sm:text-3xl" :class="nextTargets.length > 1 ? 'text-xl' : 'text-2xl'">{{ target.load }}</span>
        </p>
        <!-- wide screens have the room to name the rest -->
        <p v-if="otherExercises" class="mt-2 hidden text-sm text-[var(--ink-2)] lg:block">Then {{ otherExercises }}</p>
        <p class="link mt-1 text-sm">{{ exercises.length > 1 ? `See all ${exercises.length} exercises` : 'Open workout' }}</p>
      </template>
      <p v-else class="mt-1 text-sm">
        Nothing is planned yet.
        <span v-if="nextRest" class="text-[var(--ink-2)]">{{ weekdayDate(nextRest.date) }} is a rest day.</span>
      </p>
    </section>

    <section class="tile lg:col-span-2">
      <h2 class="label"><a :href="hashFor('body')" class="cover">Weight</a></h2>
      <template v-if="weight">
        <p class="figure">{{ weight.weight }} <span class="text-sm font-normal">lbs</span></p>
        <p class="text-xs sm:text-sm">{{ goalGap(weight.weight, dashboard.goal).replace(' lbs', '') }}</p>
        <p v-if="change" class="text-xs sm:text-sm" :class="change.closer ? 'text-[var(--good)]' : 'text-[var(--ink-2)]'">
          {{ change.text }}
        </p>
        <WeightTrend class="mt-1.5" :entries="dashboard.weights" :goal="dashboard.goal" />
      </template>
      <p v-else class="mt-1 text-sm text-[var(--ink-2)]">No weigh-ins yet.</p>
    </section>

    <section class="tile lg:col-span-2">
      <h2 class="label"><a :href="latestPr ? prLink : hashFor('strength')" class="cover">Latest PR</a></h2>
      <template v-if="latestPr">
        <!-- "225 / 210 × 3", a single and a triple, needs smaller type on phones -->
        <p class="figure" :class="{ 'max-sm:text-xl! max-sm:leading-8!': latestPr.load.includes('/') }">{{ times(latestPr.load) }}</p>
        <p class="text-sm">{{ latestPr.lift }}</p>
        <p class="text-xs text-[var(--ink-2)] sm:text-sm">{{ weekdayDate(latestPr.date) }}</p>
      </template>
      <p v-else class="mt-1 text-sm text-[var(--ink-2)]">No PRs logged yet.</p>
    </section>

    <section class="tile col-span-2 lg:col-span-4">
      <h2 class="label"><a :href="hashFor('strength')" class="cover">Main lift PRs</a></h2>
      <dl v-if="mains.length" class="grid grid-cols-3 gap-3">
        <div v-for="main in mains" :key="main.label" class="flex flex-col">
          <dt class="order-2 text-sm">{{ main.label }}</dt>
          <dd class="figure">{{ load(main.pr) }}</dd>
          <dd class="order-3 text-xs text-[var(--ink-2)] sm:text-sm">{{ dayLabel(main.pr.date) }}</dd>
        </div>
      </dl>
      <p v-else class="mt-1 text-sm text-[var(--ink-2)]">No PRs logged yet.</p>
    </section>

    <HistorySection class="col-span-2 lg:col-span-6" :dashboard="dashboard" :today="today" :section="section"
      @update:section="$emit('update:section', $event)" />
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { addDays } from '../../shared/date';
import type { Dashboard, PrHistoryEntry, PrRecord, Session, WeightEntry } from '../../types';
import HistorySection from '../components/HistorySection.vue';
import WeightTrend from '../components/WeightTrend.vue';
import { dayLabel, goalGap, load, relativeDate, times, weekdayDate, weightChange } from '../format';
import { exerciseNames, mainLifts, targets, type Target } from '../lifts';
import { hashFor, type HistoryId } from '../route';

export default {
  name: 'HomeView',
  components: { HistorySection, WeightTrend },
  props: {
    dashboard: { type: Object as PropType<Dashboard>, required: true },
    /** ISO day, passed in so a page left open overnight moves on */
    today: { type: String, required: true },
    /** The history that's open */
    section: { type: String as PropType<HistoryId>, required: true },
  },
  emits: { 'update:section': (_section: HistoryId) => true },
  computed: {
    yesterday(): string {
      return addDays(this.today, -1);
    },
    planned(): Session[] {
      return this.dashboard.sessions.filter(s => s.planned);
    },
    next(): Session | undefined {
      return this.planned.find(s => s.date >= this.today && s.type !== 'rest');
    },
    nextTargets(): Target[] {
      return this.next ? targets(this.next).filter(t => t.load) : [];
    },
    exercises(): string[] {
      return this.next ? exerciseNames(this.next) : [];
    },
    otherExercises(): string {
      return this.exercises.slice(this.nextTargets.length).join(', ');
    },
    /** A workout whose day has gone by without being ticked off */
    overdue(): Session | undefined {
      return this.planned.findLast(s => s.date < this.today);
    },
    restToday(): boolean {
      return this.dashboard.sessions.some(s => s.date === this.today && s.type === 'rest');
    },
    nextRest(): Session | undefined {
      return this.planned.find(s => s.date > this.today);
    },
    weight(): WeightEntry | undefined {
      return this.dashboard.weights[this.dashboard.weights.length - 1];
    },
    change() {
      return weightChange(this.dashboard.weights, this.dashboard.goal);
    },
    mains(): { label: string; pr: PrRecord }[] {
      return mainLifts(this.dashboard.prs);
    },
    latestPr(): PrHistoryEntry | undefined {
      return this.dashboard.prHistory[0];
    },
    /** The day it was hit, or Strength for one from before the workout log */
    prLink(): string {
      const date = this.latestPr?.date;
      return this.dashboard.sessions.some(s => s.date === date) ? hashFor('workouts', date) : hashFor('strength');
    },
  },
  methods: { dayLabel, goalGap, hashFor, load, relativeDate, times, weekdayDate },
};
</script>

<style scoped>
@reference '../style.css';

.tile {
  @apply relative min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-5;
}
.label {
  @apply text-sm font-medium text-[var(--ink-2)];
}
.figure {
  @apply text-2xl leading-8 font-semibold tabular-nums sm:text-3xl sm:leading-10;
}
/* Stretches a card's link over the whole card, so tapping anywhere opens it */
.cover::after {
  @apply absolute inset-0 rounded-xl content-[''];
}
.tile:hover:has(.cover) {
  border-color: var(--axis);
}
</style>
