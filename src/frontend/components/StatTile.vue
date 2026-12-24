<template>
  <div class="card max-sm:p-3">
    <p class="text-sm text-[var(--ink-2)]">{{ label }}</p>
    <p class="mt-1 text-3xl font-semibold tabular-nums">{{ value }}</p>
    <p v-if="sub" class="mt-1 text-xs text-[var(--ink-muted)] sm:text-sm">{{ sub }}</p>
  </div>
</template>

<script lang="ts">
export default {
  name: 'StatTile',
  props: {
    label: { type: String, required: true },
    value: { type: String, required: true },
    /** Muted context line, e.g. the PR date */
    sub: { type: String, default: '' },
  },
};
</script>
