<template>
  <p class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-2)]">
    <span v-if="session.planned"
      class="rounded-[4px] border border-dashed border-[var(--ink-muted)] px-1.5 py-px font-medium text-[var(--ink)]">
      Planned, not done yet
    </span>
    <span class="flex items-center gap-1.5">
      <span class="h-3 w-3 rounded-[3px]"
        :style="{ background: typeColor[session.type], opacity: session.planned ? '0.45' : '1' }" />
      {{ typeLabel[session.type] }}
    </span>
    <span v-if="session.feel !== undefined">
      Feel <strong class="font-semibold text-[var(--ink)]">{{ session.feel }}</strong> / 10
      <template v-if="session.feelNote">· {{ session.feelNote }}</template>
    </span>
    <span v-for="pr in session.prs" :key="`${pr.lift}-${load(pr)}`" class="font-medium text-[var(--good)]">
      PR — {{ pr.lift }} {{ load(pr) }}
    </span>
  </p>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Session } from '../../types';
import { load } from '../format';
import { typeColor, typeLabel } from '../sessionType';

export default {
  name: 'SessionMeta',
  props: {
    session: { type: Object as PropType<Session>, required: true },
  },
  data: () => ({ typeColor, typeLabel }),
  methods: { load },
};
</script>
