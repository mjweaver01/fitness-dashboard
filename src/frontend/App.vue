<template>
  <div class="flex flex-col">
    <TabNav :current="route.tab" @home="toTop" />

    <!-- the bottom padding keeps the last card clear of the phone tab bar -->
    <main class="mx-auto w-full max-w-5xl px-4 pt-2.5 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:p-6">
      <!-- Home saves the line on phones, where the tab bar already says it -->
      <h1 class="mb-4 text-2xl font-semibold" :class="{ 'max-sm:sr-only': route.tab === 'home' }">{{ title }}</h1>

      <p v-if="error" class="card text-sm">{{ error }}</p>
      <p v-else-if="!dashboard" class="text-sm text-[var(--ink-muted)]">Loading…</p>

      <template v-else>
        <HomeView v-if="route.tab === 'home'" :dashboard="dashboard" :today="today" :section="route.history"
          @update:section="openHistory" />
        <WorkoutsView v-else-if="route.tab === 'workouts'" :sessions="dashboard.sessions" :date="workoutDate"
          @update:date="openWorkout" />
        <StrengthView v-else-if="route.tab === 'strength'" :dashboard="dashboard" />
        <BodyView v-else :dashboard="dashboard" :today="today" />
      </template>
    </main>
  </div>
</template>

<script lang="ts">
import type { Dashboard } from '../types';
import { localToday } from '../shared/date';
import TabNav from './components/TabNav.vue';
import { loadDashboard } from './loadDashboard';
import { hashFor, parseHash, tabs, type HistoryId } from './route';
import { latestWorkout } from './sessionType';
import BodyView from './views/BodyView.vue';
import HomeView from './views/HomeView.vue';
import StrengthView from './views/StrengthView.vue';
import WorkoutsView from './views/WorkoutsView.vue';

/** Coming back to a page older than this fetches the logs again */
const STALE_MS = 5 * 60_000;

/** How far down each visited page was, by the key kept in its history entry */
const scrolled = new Map<number, number>();

export default {
  name: 'App',
  components: { TabNav, HomeView, WorkoutsView, StrengthView, BodyView },
  data: () => ({
    dashboard: null as Dashboard | null,
    error: '',
    route: parseHash(window.location.hash),
    today: localToday(),
    loadedAt: 0,
    /** Key of the history entry on screen */
    entry: 0,
  }),
  computed: {
    title(): string {
      return tabs.find(t => t.id === this.route.tab)!.label;
    },
    /** The day in the address, or the latest workout when there's none (or no such day) */
    workoutDate(): string {
      const sessions = this.dashboard?.sessions ?? [];
      const asked = sessions.find(s => s.date === this.route.date);
      return (asked ?? latestWorkout(sessions))?.date ?? '';
    },
  },
  watch: {
    title: {
      immediate: true,
      handler(title: string) {
        document.title = `${title} · Fitness Dashboard`;
      },
    },
  },
  async created() {
    // Pages are drawn after the address changes, too late for the browser's own scroll restoring
    window.history.scrollRestoration = 'manual';
    this.markEntry();
    window.addEventListener('hashchange', this.onHashChange);
    document.addEventListener('visibilitychange', this.onVisible);
    try {
      await this.load();
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Failed to load dashboard';
    }
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.onHashChange);
    document.removeEventListener('visibilitychange', this.onVisible);
  },
  methods: {
    async load() {
      this.dashboard = await loadDashboard();
      this.loadedAt = Date.now();
      this.today = localToday();
      this.error = '';
    },
    /** Phones keep the page open for days, so catch up when it's looked at again. */
    onVisible() {
      if (document.visibilityState !== 'visible' || Date.now() - this.loadedAt < STALE_MS) return;
      this.load().catch(() => {}); // offline: keep showing what's there
    },
    onHashChange() {
      const before = this.route.tab;
      scrolled.set(this.entry, window.scrollY);
      this.markEntry();
      this.route = parseHash(window.location.hash);
      if (this.route.tab === before) return;
      this.$nextTick(() => {
        // Back and Forward return to where that page was left
        const top = scrolled.get(this.entry);
        window.scrollTo(0, top ?? 0);
        // A link to one day, like Home's next workout, lands on that day rather than the heatmap above it
        if (top === undefined && this.route.date) document.getElementById('workout')?.scrollIntoView();
      });
    },
    /** A new page has no key yet; one reached by Back or Forward still has its own. */
    markEntry() {
      this.entry = window.history.state?.key ?? Date.now();
      window.history.replaceState({ ...window.history.state, key: this.entry }, '');
    },
    toTop() {
      window.scrollTo(0, 0);
    },
    /** Like flipping days: the address follows, without a step for Back to undo. */
    openHistory(history: HistoryId) {
      window.history.replaceState(window.history.state, '', hashFor('home', history));
      this.route = { tab: 'home', history };
    },
    /** Flipping days updates the address in place, so Back leaves the tab instead of replaying days. */
    openWorkout(date: string) {
      window.history.replaceState(window.history.state, '', hashFor('workouts', date));
      this.route = { ...this.route, tab: 'workouts', date };
    },
  },
};
</script>
