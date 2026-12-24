<template>
  <div>
    <template v-for="(block, i) in blocks.main" :key="`${session.date}-${i}`">
      <p v-if="block.kind === 'text'" class="mt-2 max-w-prose text-sm text-[var(--ink-2)]">
        <InlineMarkdown :text="block.text" />
      </p>

      <!-- a table on wide screens; on phones each exercise stacks into its own block -->
      <table v-else class="mt-4 block w-full text-left text-sm sm:table">
        <thead class="hidden text-xs text-[var(--ink-2)] sm:table-header-group">
          <tr>
            <th v-for="header in block.headers" :key="header" class="py-1.5 pr-4 font-medium last:pr-0">{{ header }}</th>
          </tr>
        </thead>
        <tbody class="block sm:table-row-group">
          <tr v-for="(row, r) in block.rows" :key="r"
            class="block border-t border-[var(--border)] py-2 align-top sm:table-row sm:py-0"
            :class="{ 'opacity-60': row.skipped }">
            <td v-for="(cell, c) in row.cells" :key="c" class="sm:table-cell sm:py-1.5 sm:pr-4 sm:last:pr-0"
              :class="cellClass(block.headers[c], cell, row.cells[c - 1])">
              <InlineMarkdown :text="cell" />
            </td>
          </tr>
        </tbody>
      </table>
    </template>

    <component :is="foldNotes ? 'details' : 'div'" v-if="blocks.notes.length" :key="session.date" class="mt-5">
      <summary v-if="foldNotes" class="cursor-pointer py-1 text-xs text-[var(--ink-muted)]">Notes for this workout</summary>
      <h3 v-else class="text-xs font-medium tracking-wide text-[var(--ink-2)] uppercase">Notes</h3>
      <template v-for="(block, i) in blocks.notes" :key="i">
        <p v-if="block.kind === 'text'" class="mt-2 max-w-prose text-sm text-[var(--ink-2)]">
          <InlineMarkdown :text="block.text" />
        </p>
      </template>
    </component>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { Session, SessionBlock } from '../../types';
import InlineMarkdown from './InlineMarkdown';

export default {
  name: 'SessionBlocks',
  components: { InlineMarkdown },
  props: {
    session: { type: Object as PropType<Session>, required: true },
    /** Tuck the notes behind a toggle, leaving just what to lift */
    foldNotes: { type: Boolean, default: false },
  },
  computed: {
    /** What was lifted comes first; the notes above it in the log move below. */
    blocks(): { main: SessionBlock[]; notes: SessionBlock[] } {
      const all = this.session.blocks;
      const firstTable = Math.max(0, all.findIndex(b => b.kind === 'table'));
      return { main: all.slice(firstTable), notes: all.slice(0, firstTable) };
    },
  },
  methods: {
    /** Headers vary, e.g. "Band" or "Distance". On phones, sets and weight share one line. */
    cellClass(header = '', cell: string, before = ''): string {
      const empty = !cell || cell === '—';
      if (/^(exercise|movement)$/i.test(header)) return 'block font-medium sm:font-normal';
      if (/^notes$/i.test(header)) return `${empty ? 'hidden' : 'block'} text-[var(--ink-2)]`;

      const weight = /^(weight|band)$/i.test(header);
      const separator = before && before !== '—' ? "before:mx-1.5 before:text-[var(--ink-muted)] before:content-['·'] sm:before:hidden" : '';
      return `${empty ? 'hidden' : 'inline'} ${weight ? `tabular-nums ${separator}` : 'text-[var(--ink-2)]'}`;
    },
  },
};
</script>
