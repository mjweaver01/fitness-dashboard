<template>
  <div class="card">
    <h2 class="font-semibold">PR history</h2>
    <p class="text-sm text-[var(--ink-2)]">Every main-lift PR, newest first</p>

    <PrTable class="mt-4" :prs="shown" />

    <button v-if="history.length > limit" type="button"
      class="mt-3 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-2)]" @click="expanded = !expanded">
      {{ expanded ? 'Show less' : `Show all ${history.length}` }}
    </button>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { PrHistoryEntry } from '../../types';
import PrTable from './PrTable.vue';

export default {
  name: 'PrHistory',
  components: { PrTable },
  props: {
    history: { type: Array as PropType<PrHistoryEntry[]>, required: true },
  },
  data: () => ({ expanded: false, limit: 8 }),
  computed: {
    shown(): PrHistoryEntry[] {
      return this.expanded ? this.history : this.history.slice(0, this.limit);
    },
  },
};
</script>
