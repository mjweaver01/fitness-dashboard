<template>
  <div class="card pt-0! max-sm:px-3! max-sm:pb-3!">
    <p v-if="!months.length" class="pt-5 text-sm text-[var(--ink-muted)]">No workouts logged yet.</p>
    <template v-else>
      <!-- stays on screen, so any month is one tap away from anywhere in the list -->
      <div ref="bar" class="sticky top-0 z-10 -mx-px bg-[var(--surface)] px-px pt-3 pb-1.5 sm:top-12">
        <ChipRow :chips="chips" :selected="month" label="Jump to month" @select="jump" />
      </div>

      <section v-for="group in months" :key="group.id" :data-month="group.id">
        <h3 class="flex items-baseline justify-between gap-3 pt-2 pb-1.5 text-sm font-semibold">
          {{ group.title }}
          <span class="text-xs font-normal text-[var(--ink-2)]">{{ group.count }}</span>
        </h3>
        <ul>
          <li v-for="s in group.sessions" :key="s.date">
            <a :href="hashFor('workouts', s.date)"
              class="flex items-center gap-2.5 border-t border-[var(--border)] text-sm hover:bg-[var(--series-wash)]"
              :class="s.type === 'rest' ? 'min-h-9 text-[var(--ink-2)]' : 'min-h-11 py-1.5'">
              <span class="w-12 shrink-0 text-xs whitespace-nowrap text-[var(--ink-2)] tabular-nums sm:w-14 sm:text-sm">{{ dayInMonth(s.date) }}</span>
              <span class="h-3 w-3 shrink-0 rounded-[3px]" :style="{ background: typeColor[s.type] }" aria-hidden="true" />
              <span class="min-w-0 flex-1">
                <span class="block" :class="{ 'font-medium': s.type !== 'rest' }">{{ s.title }}</span>
                <span v-if="s.planned" class="block text-xs text-[var(--ink-2)]">Not marked done</span>
                <span v-if="s.prs.length" class="block text-xs font-medium text-[var(--good)]">
                  PR: {{ prText(s) }}
                </span>
              </span>
              <span v-if="s.feel !== undefined" class="shrink-0 text-xs text-[var(--ink-2)]">
                Feel <strong class="text-sm font-semibold text-[var(--ink)]">{{ s.feel }}</strong><span class="max-sm:sr-only"> / 10</span>
              </span>
            </a>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { PrEvent, Session } from '../../types';
import { dayInMonth, load, monthLabel } from '../format';
import { hashFor } from '../route';
import { typeColor } from '../sessionType';
import ChipRow, { type Chip } from './ChipRow.vue';

/** Every day in the log up to today, newest first; what's still planned is on the card above */
export default {
  name: 'WorkoutHistory',
  components: { ChipRow },
  props: {
    /** Oldest first */
    sessions: { type: Array as PropType<Session[]>, required: true },
    today: { type: String, required: true },
  },
  data: () => ({ typeColor, month: '' }),
  computed: {
    months(): { id: string; title: string; count: string; sessions: Session[] }[] {
      const byMonth = new Map<string, Session[]>();
      for (const session of this.sessions) {
        if (session.planned && session.date >= this.today) continue;
        const id = session.date.slice(0, 7);
        byMonth.set(id, [session, ...(byMonth.get(id) ?? [])]);
      }
      return [...byMonth].reverse().map(([id, sessions]) => {
        const count = sessions.filter(s => s.type !== 'rest' && !s.planned).length;
        return { id, title: monthLabel(id, 'long'), count: `${count} ${count === 1 ? 'workout' : 'workouts'}`, sessions };
      });
    },
    chips(): Chip[] {
      return this.months.map(m => ({ id: m.id, label: monthLabel(m.id, 'short', this.today) }));
    },
  },
  created() {
    this.month = this.months[0]?.id ?? '';
  },
  mounted() {
    window.addEventListener('scroll', this.onScroll, { passive: true });
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.onScroll);
  },
  methods: {
    dayInMonth,
    hashFor,
    /** Two PRs on one lift share its name: "Floor Press 225, 210 × 3" */
    prText({ prs }: { prs: PrEvent[] }): string {
      return prs.map((pr, i) => (prs[i - 1]?.lift === pr.lift ? load(pr) : `${pr.lift} ${load(pr)}`)).join(', ');
    },
    /** Where the month bar ends once it's stuck: below the page header on wide screens */
    barEnd(): number {
      const bar = this.$refs.bar as HTMLElement;
      return parseFloat(getComputedStyle(bar).top) + bar.offsetHeight;
    },
    groups(): HTMLElement[] {
      return [...(this.$el as HTMLElement).querySelectorAll<HTMLElement>('[data-month]')];
    },
    jump(id: string) {
      const group = this.groups().find(g => g.dataset.month === id);
      if (group) window.scrollTo(0, window.scrollY + group.getBoundingClientRect().top - this.barEnd());
    },
    /** Mark the month being read: the last one whose heading has reached the bar */
    onScroll() {
      if (!this.months.length) return;
      const end = this.barEnd() + 2;
      const reached = this.groups().filter(g => g.getBoundingClientRect().top <= end).pop();
      this.month = reached?.dataset.month ?? this.months[0]!.id;
    },
  },
};
</script>
