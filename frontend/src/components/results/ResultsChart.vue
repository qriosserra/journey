<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { VisXYContainer, VisArea, VisLine, VisAxis, VisCrosshair, VisTooltip } from '@unovis/vue'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import type { AnalyzeRoutesResponse } from '@/types/directions'

const { t } = useI18n()

const props = defineProps<{
  results: AnalyzeRoutesResponse | null
}>()

/** Chart color scheme for each traffic model */
const TRAFFIC_MODEL_COLORS = {
  optimistic: 'hsl(142, 71%, 45%)',
  bestGuess: 'hsl(45, 93%, 47%)',
  pessimistic: 'hsl(0, 72%, 51%)',
} as const

/** Chart config for shadcn ChartContainer */
const chartConfig = computed<ChartConfig>(() => ({
  optimistic: {
    label: t('results.optimistic'),
    color: TRAFFIC_MODEL_COLORS.optimistic,
  },
  bestGuess: {
    label: t('results.bestGuess'),
    color: TRAFFIC_MODEL_COLORS.bestGuess,
  },
  pessimistic: {
    label: t('results.pessimistic'),
    color: TRAFFIC_MODEL_COLORS.pessimistic,
  },
}))

/** Determine which traffic models are present in the data */
const hasOptimistic = computed(() =>
  props.results?.results?.[0]?.selectedRoute.durations.optimisticSeconds !== undefined,
)
const hasBestGuess = computed(() =>
  props.results?.results?.[0]?.selectedRoute.durations.bestGuessSeconds !== undefined,
)
const hasPessimistic = computed(() =>
  props.results?.results?.[0]?.selectedRoute.durations.pessimisticSeconds !== undefined,
)

interface ChartDataPoint {
  time: string
  index: number
  optimistic: number
  bestGuess: number
  pessimistic: number
}

/** Transform results into chart-friendly data sorted by time */
const chartData = computed<ChartDataPoint[]>(() => {
  if (!props.results?.results) return []

  return [...props.results.results]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((slot, index) => ({
      time: slot.time,
      index,
      optimistic: Math.round((slot.selectedRoute.durations.optimisticSeconds ?? 0) / 60),
      bestGuess: Math.round((slot.selectedRoute.durations.bestGuessSeconds ?? 0) / 60),
      pessimistic: Math.round((slot.selectedRoute.durations.pessimisticSeconds ?? 0) / 60),
    }))
})

/** Format minutes for axis labels */
function formatMinutes(value: number): string {
  const hours = Math.floor(value / 60)
  const minutes = Math.round(value % 60)
  if (hours > 0) {
    return `${hours}h${minutes > 0 ? minutes : ''}`
  }
  return `${value}min`
}

/** Format tooltip content */
function tooltipTemplate(point: ChartDataPoint): string {
  if (!point) return ''

  const lines: string[] = [
    `<div class="rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-md text-xs z-50">`,
    `<div class="font-semibold mb-1.5 text-muted-foreground">${point.time}</div>`,
  ]

  // Add layers in visual order (top to bottom: optimistic, bestGuess, pessimistic)
  if (hasOptimistic.value) {
    lines.push(`<div class="flex items-center justify-between gap-4 mb-1">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full" style="background:${TRAFFIC_MODEL_COLORS.optimistic}"></span>
        <span>${t('results.optimistic')}</span>
      </div>
      <strong class="font-medium">${formatMinutes(point.optimistic)}</strong>
    </div>`)
  }
  if (hasBestGuess.value) {
    lines.push(`<div class="flex items-center justify-between gap-4 mb-1">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full" style="background:${TRAFFIC_MODEL_COLORS.bestGuess}"></span>
        <span>${t('results.bestGuess')}</span>
      </div>
      <strong class="font-medium">${formatMinutes(point.bestGuess)}</strong>
    </div>`)
  }
  if (hasPessimistic.value) {
    lines.push(`<div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full" style="background:${TRAFFIC_MODEL_COLORS.pessimistic}"></span>
        <span>${t('results.pessimistic')}</span>
      </div>
      <strong class="font-medium">${formatMinutes(point.pessimistic)}</strong>
    </div>`)
  }

  lines.push('</div>')
  return lines.join('')
}
</script>

<template>
  <div class="h-full w-full flex flex-col relative">
    <!-- SVG Gradients -->
    <svg style="width: 0; height: 0; position: absolute;" aria-hidden="true">
      <defs>
        <linearGradient id="fillOptimistic" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stop-color="hsl(142, 71%, 45%)" stop-opacity="0.3" />
          <stop offset="95%" stop-color="hsl(142, 71%, 45%)" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="fillBestGuess" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stop-color="hsl(45, 93%, 47%)" stop-opacity="0.3" />
          <stop offset="95%" stop-color="hsl(45, 93%, 47%)" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="fillPessimistic" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stop-color="hsl(0, 72%, 51%)" stop-opacity="0.3" />
          <stop offset="95%" stop-color="hsl(0, 72%, 51%)" stop-opacity="0" />
        </linearGradient>
      </defs>
    </svg>

    <!-- Legend -->
    <div class="flex items-center gap-4 mb-4 px-2">
      <div v-if="hasOptimistic" class="flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ background: TRAFFIC_MODEL_COLORS.optimistic }" />
        <span class="text-xs text-muted-foreground">{{ t('results.optimistic') }}</span>
      </div>
      <div v-if="hasBestGuess" class="flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ background: TRAFFIC_MODEL_COLORS.bestGuess }" />
        <span class="text-xs text-muted-foreground">{{ t('results.bestGuess') }}</span>
      </div>
      <div v-if="hasPessimistic" class="flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ background: TRAFFIC_MODEL_COLORS.pessimistic }" />
        <span class="text-xs text-muted-foreground">{{ t('results.pessimistic') }}</span>
      </div>
    </div>

    <!-- Chart -->
    <div class="flex-1 min-h-0">
      <ChartContainer :config="chartConfig" :cursor="true" class="h-full w-full !aspect-auto">
        <VisXYContainer :data="chartData" :padding="{ top: 10, right: 10, bottom: 0, left: 0 }">
          <!-- Y Axis (duration in minutes) -->
          <VisAxis
            type="y"
            :tick-format="formatMinutes"
            :grid-line="true"
            :domain-line="false"
            :tick-line="false"
            label="Duration"
          />

          <!-- X Axis (time slots) -->
          <VisAxis
            type="x"
            :tick-format="(i: number) => chartData[i]?.time ?? ''"
            :grid-line="false"
            :domain-line="true"
            :tick-line="true"
            label="Time Slot"
          />

          <!-- Layers (bottom to top: pessimistic, bestGuess, optimistic) -->
          
          <!-- Pessimistic Layer -->
          <VisArea
            v-if="hasPessimistic"
            :x="(_d: ChartDataPoint, i: number) => i"
            :y="(d: ChartDataPoint) => d.pessimistic"
            color="url(#fillPessimistic)"
            :opacity="1"
            :curve-type="'monotoneX'"
          />
          <VisLine
            v-if="hasPessimistic"
            :x="(_d: ChartDataPoint, i: number) => i"
            :y="(d: ChartDataPoint) => d.pessimistic"
            :color="TRAFFIC_MODEL_COLORS.pessimistic"
            :curve-type="'monotoneX'"
          />

          <!-- Best Guess Layer -->
          <VisArea
            v-if="hasBestGuess"
            :x="(_d: ChartDataPoint, i: number) => i"
            :y="(d: ChartDataPoint) => d.bestGuess"
            color="url(#fillBestGuess)"
            :opacity="1"
            :curve-type="'monotoneX'"
          />
          <VisLine
            v-if="hasBestGuess"
            :x="(_d: ChartDataPoint, i: number) => i"
            :y="(d: ChartDataPoint) => d.bestGuess"
            :color="TRAFFIC_MODEL_COLORS.bestGuess"
            :curve-type="'monotoneX'"
          />

          <!-- Optimistic Layer -->
          <VisArea
            v-if="hasOptimistic"
            :x="(_d: ChartDataPoint, i: number) => i"
            :y="(d: ChartDataPoint) => d.optimistic"
            color="url(#fillOptimistic)"
            :opacity="1"
            :curve-type="'monotoneX'"
          />
          <VisLine
            v-if="hasOptimistic"
            :x="(_d: ChartDataPoint, i: number) => i"
            :y="(d: ChartDataPoint) => d.optimistic"
            :color="TRAFFIC_MODEL_COLORS.optimistic"
            :curve-type="'monotoneX'"
          />

          <VisCrosshair :template="tooltipTemplate" color="hsl(var(--border))" />
          <VisTooltip />
        </VisXYContainer>
      </ChartContainer>
    </div>
  </div>
</template>

<style scoped>
:deep(.vis-crosshair-line) {
  stroke: hsl(var(--border));
  stroke-dasharray: 4 4;
}

:deep(.vis-crosshair-circle) {
  fill: hsl(var(--background));
  stroke-width: 2.5px;
  /* Unovis sets --vis-color dynamically for each circle, so we use it for the stroke */
  stroke: var(--vis-color);
  r: 4.5;
}
</style>
