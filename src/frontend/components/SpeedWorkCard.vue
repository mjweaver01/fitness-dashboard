<template>
  <div class="card">
    <h2 class="font-semibold">Speed work</h2>
    <p class="text-sm text-[var(--ink-2)]">Weights for dynamic effort days</p>

    <table class="mt-3 w-full text-left text-sm">
      <thead class="align-bottom text-xs text-[var(--ink-2)]">
        <tr>
          <th class="py-1.5 pr-3 font-medium">Step</th>
          <th v-for="lift in speedWork.lifts" :key="lift.lift" class="py-1.5 pr-3 font-medium last:pr-0">
            {{ lift.lift.replace(/^Speed /, '') }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(step, i) in speedWork.lifts[0]?.steps" :key="step.label" class="border-t border-[var(--border)]">
          <td class="py-1.5 pr-3 whitespace-nowrap text-[var(--ink-2)]">{{ step.label }}</td>
          <td v-for="lift in speedWork.lifts" :key="lift.lift" class="py-1.5 pr-3 font-medium tabular-nums last:pr-0">
            {{ lift.steps[i]?.weight }}
          </td>
        </tr>
        <tr class="border-t border-[var(--border)] align-top text-xs text-[var(--ink-muted)]">
          <td class="py-1.5 pr-3">Based on</td>
          <td v-for="lift in speedWork.lifts" :key="lift.lift" class="py-1.5 pr-3 last:pr-0">{{ lift.basis }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="speedWork.nextUp" class="mt-3 text-sm">
      <span class="font-medium">Next up:</span>{{ ' ' }}<span class="text-[var(--ink-2)]">{{ speedWork.nextUp }}</span>
    </p>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import type { SpeedWork } from '../../types';

export default {
  name: 'SpeedWorkCard',
  props: {
    speedWork: { type: Object as PropType<SpeedWork>, required: true },
  },
};
</script>
