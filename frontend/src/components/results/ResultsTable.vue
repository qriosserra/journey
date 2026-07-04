<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ChevronDown,
  WrapText,
  Columns3,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-vue-next'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { AnalyzeRoutesResponse, TimeSlotResult } from '@/types/directions'

const { t } = useI18n()

const props = defineProps<{
  results: AnalyzeRoutesResponse | null
  isLoading: boolean
  targetTrafficModel: string
  selectedDuration: string
}>()

const isWrapped = ref(false)
const expandedRows = ref<Set<number>>(new Set())
const copiedId = ref<string | null>(null)

type SortColumn = 'time' | 'distance' | 'optimistic' | 'bestGuess' | 'pessimistic' | null
const userSortColumn = ref<SortColumn>(null)
const userSortDirection = ref<'asc' | 'desc'>('asc')

const effectiveSortColumn = computed<SortColumn>(() => {
  if (userSortColumn.value) return userSortColumn.value
  
  switch (props.targetTrafficModel) {
    case 'optimistic': return 'optimistic'
    case 'best_guess': return 'bestGuess'
    case 'pessimistic': return 'pessimistic'
    default: return 'pessimistic'
  }
})

const effectiveSortDirection = computed<'asc' | 'desc'>(() => {
  if (userSortColumn.value) return userSortDirection.value
  return props.selectedDuration === 'longest' ? 'desc' : 'asc'
})

watch([() => props.targetTrafficModel, () => props.selectedDuration], () => {
  userSortColumn.value = null
})

function toggleSort(column: SortColumn) {
  if (effectiveSortColumn.value === column) {
    userSortDirection.value = effectiveSortDirection.value === 'asc' ? 'desc' : 'asc'
    userSortColumn.value = column
  } else {
    userSortColumn.value = column
    userSortDirection.value = 'asc'
  }
}

const sortedResults = computed(() => {
  if (!props.results?.results) return []
  const arr = [...props.results.results]
  if (!effectiveSortColumn.value) return arr

  return arr.sort((a, b) => {
    let valA = 0, valB = 0;
    switch (effectiveSortColumn.value) {
      case 'time':
        valA = a.timestamp; valB = b.timestamp; break;
      case 'distance':
        valA = a.selectedRoute.distanceMeters ?? 0; valB = b.selectedRoute.distanceMeters ?? 0; break;
      case 'optimistic':
        valA = a.selectedRoute.durations.optimisticSeconds ?? 0; valB = b.selectedRoute.durations.optimisticSeconds ?? 0; break;
      case 'bestGuess':
        valA = a.selectedRoute.durations.bestGuessSeconds ?? 0; valB = b.selectedRoute.durations.bestGuessSeconds ?? 0; break;
      case 'pessimistic':
        valA = a.selectedRoute.durations.pessimisticSeconds ?? 0; valB = b.selectedRoute.durations.pessimisticSeconds ?? 0; break;
    }
    return effectiveSortDirection.value === 'asc' ? valA - valB : valB - valA;
  })
})

/** Target traffic model label for wrapped column header */
const wrappedColumnLabel = computed(() => {
  if (!props.results) return ''
  const key = props.targetTrafficModel === 'best_guess' ? 'bestGuess' : props.targetTrafficModel
  return `${t(`results.${key}`)} ${t('results.duration')}`
})

const hasOptimistic = computed(() => {
  return props.results?.results?.[0]?.selectedRoute.durations.optimisticSeconds !== undefined
})

const hasBestGuess = computed(() => {
  return props.results?.results?.[0]?.selectedRoute.durations.bestGuessSeconds !== undefined
})

const hasPessimistic = computed(() => {
  return props.results?.results?.[0]?.selectedRoute.durations.pessimisticSeconds !== undefined
})

function toggleWrap() {
  isWrapped.value = !isWrapped.value
}

function toggleExpandRow(timestamp: number) {
  if (expandedRows.value.has(timestamp)) {
    expandedRows.value.delete(timestamp)
  } else {
    expandedRows.value.clear()
    expandedRows.value.add(timestamp)
  }
}

/** Format seconds to readable duration */
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  if (hours > 0) {
    return `${hours}h ${minutes}min`
  }
  return `${minutes} min`
}

/** Copy text to clipboard */
async function copyText(text: string | undefined, id: string) {
  if (!text) return
  
  try {
    await navigator.clipboard.writeText(text)
    copiedId.value = id
    setTimeout(() => {
      copiedId.value = null
    }, 2000)
  } catch {
    // Clipboard API not available
  }
}

/** Check if a slot is the target one (highlighted) */
const targetSlot = computed(() => {
  if (!props.results?.results || props.results.results.length === 0) return null

  const arr = [...props.results.results]
  let model: 'optimistic' | 'bestGuess' | 'pessimistic' = 'pessimistic'
  if (props.targetTrafficModel === 'optimistic') model = 'optimistic'
  if (props.targetTrafficModel === 'best_guess') model = 'bestGuess'
  
  const dir = props.selectedDuration === 'longest' ? 'desc' : 'asc'

  arr.sort((a, b) => {
    let valA = 0, valB = 0;
    switch (model) {
      case 'optimistic':
        valA = a.selectedRoute.durations.optimisticSeconds ?? 0; valB = b.selectedRoute.durations.optimisticSeconds ?? 0; break;
      case 'bestGuess':
        valA = a.selectedRoute.durations.bestGuessSeconds ?? 0; valB = b.selectedRoute.durations.bestGuessSeconds ?? 0; break;
      case 'pessimistic':
        valA = a.selectedRoute.durations.pessimisticSeconds ?? 0; valB = b.selectedRoute.durations.pessimisticSeconds ?? 0; break;
    }
    return dir === 'asc' ? valA - valB : valB - valA;
  })

  return arr[0]
})

function isTargetSlot(slot: TimeSlotResult): boolean {
  return targetSlot.value === slot
}
</script>

<template>
  <div class="rounded-xl border border-border bg-card shadow-sm flex flex-col h-full overflow-hidden">
    <!-- Header -->
    <div
      class="flex items-center justify-between border-b border-border px-5 py-3 shrink-0"
    >
      <h2 class="text-sm font-semibold text-foreground">
        {{ t('results.title') }}
      </h2>
    </div>

    <!-- Loading state -->
    <div
      v-if="isLoading"
      class="flex-1 flex items-center justify-center gap-2 text-muted-foreground"
    >
      <Loader2 class="h-5 w-5 animate-spin" />
      <span class="text-sm">{{ t('common.loading') }}</span>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!results"
      class="flex-1 flex items-center justify-center text-sm text-muted-foreground"
    >
      {{ t('results.noResults') }}
    </div>

    <!-- Results table -->
    <!-- Results table -->
    <ScrollArea v-else class="flex-1 min-h-0 [&_[data-slot=scroll-area-scrollbar][data-orientation=vertical]]:mt-9 [&_[data-slot=scroll-area-scrollbar][data-orientation=vertical]]:!h-[calc(100%-2.25rem)]" type="auto">
      <table class="w-full text-sm">
        <thead class="sticky top-0 z-10 bg-muted">
          <tr>
            <!-- Expand toggle column -->
            <th class="w-8 px-2 py-2.5" />
            <th 
              class="group cursor-pointer select-none whitespace-nowrap px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hover:bg-accent/50 transition-colors"
              @click="toggleSort('time')"
            >
              <div class="flex items-center gap-1">
                {{ t('results.timeSlot') }}
                <ArrowUp v-if="effectiveSortColumn === 'time' && effectiveSortDirection === 'asc'" class="h-3 w-3" />
                <ArrowDown v-else-if="effectiveSortColumn === 'time' && effectiveSortDirection === 'desc'" class="h-3 w-3" />
                <ArrowUpDown v-else class="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-40" />
              </div>
            </th>
            <th class="whitespace-nowrap px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
              {{ t('results.route') }}
            </th>
            <th 
              class="group cursor-pointer select-none whitespace-nowrap px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hover:bg-accent/50 transition-colors"
              @click="toggleSort('distance')"
            >
              <div class="flex items-center gap-1">
                {{ t('results.distance') }}
                <ArrowUp v-if="effectiveSortColumn === 'distance' && effectiveSortDirection === 'asc'" class="h-3 w-3" />
                <ArrowDown v-else-if="effectiveSortColumn === 'distance' && effectiveSortDirection === 'desc'" class="h-3 w-3" />
                <ArrowUpDown v-else class="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-40" />
              </div>
            </th>
            <!-- Duration columns (Animated) -->
            <th 
              v-if="hasOptimistic"
              class="group cursor-pointer select-none whitespace-nowrap text-left text-xs font-medium text-muted-foreground transition-all duration-300"
              :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'w-0 px-0 py-0 opacity-0 border-none' : 'px-4 py-2.5 hover:bg-accent/50'"
              @click="isWrapped && targetTrafficModel !== 'optimistic' ? null : toggleSort('optimistic')"
            >
              <div class="transition-all duration-300 overflow-hidden flex items-center" :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                <div class="flex items-center gap-1">
                  {{ isWrapped ? wrappedColumnLabel : t('results.optimistic') }}
                  <ArrowUp v-if="effectiveSortColumn === 'optimistic' && effectiveSortDirection === 'asc'" class="h-3 w-3 shrink-0" />
                  <ArrowDown v-else-if="effectiveSortColumn === 'optimistic' && effectiveSortDirection === 'desc'" class="h-3 w-3 shrink-0" />
                  <ArrowUpDown v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-40" />
                </div>
              </div>
            </th>
            <th 
              v-if="hasBestGuess"
              class="group cursor-pointer select-none whitespace-nowrap text-left text-xs font-medium text-muted-foreground transition-all duration-300"
              :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'w-0 px-0 py-0 opacity-0 border-none' : 'px-4 py-2.5 hover:bg-accent/50'"
              @click="isWrapped && targetTrafficModel !== 'best_guess' ? null : toggleSort('bestGuess')"
            >
              <div class="transition-all duration-300 overflow-hidden flex items-center" :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                <div class="flex items-center gap-1">
                  {{ isWrapped ? wrappedColumnLabel : t('results.bestGuess') }}
                  <ArrowUp v-if="effectiveSortColumn === 'bestGuess' && effectiveSortDirection === 'asc'" class="h-3 w-3 shrink-0" />
                  <ArrowDown v-else-if="effectiveSortColumn === 'bestGuess' && effectiveSortDirection === 'desc'" class="h-3 w-3 shrink-0" />
                  <ArrowUpDown v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-40" />
                </div>
              </div>
            </th>
            <th 
              v-if="hasPessimistic"
              class="group cursor-pointer select-none whitespace-nowrap text-left text-xs font-medium text-muted-foreground transition-all duration-300"
              :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'w-0 px-0 py-0 opacity-0 border-none' : 'px-4 py-2.5 hover:bg-accent/50'"
              @click="isWrapped && targetTrafficModel !== 'pessimistic' ? null : toggleSort('pessimistic')"
            >
              <div class="transition-all duration-300 overflow-hidden flex items-center" :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                <div class="flex items-center gap-1">
                  {{ isWrapped ? wrappedColumnLabel : t('results.pessimistic') }}
                  <ArrowUp v-if="effectiveSortColumn === 'pessimistic' && effectiveSortDirection === 'asc'" class="h-3 w-3 shrink-0" />
                  <ArrowDown v-else-if="effectiveSortColumn === 'pessimistic' && effectiveSortDirection === 'desc'" class="h-3 w-3 shrink-0" />
                  <ArrowUpDown v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-40" />
                </div>
              </div>
            </th>

            <!-- Wrap toggle column -->
            <th class="w-8 px-2 py-2.5 text-right">
              <button
                class="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                :title="isWrapped ? t('results.unwrapColumns') : t('results.wrapColumns')"
                @click="toggleWrap"
              >
                <WrapText v-if="!isWrapped" class="h-3.5 w-3.5" />
                <Columns3 v-else class="h-3.5 w-3.5" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="slot in sortedResults"
            :key="slot.timestamp"
          >
            <!-- Main row (selected route) -->
            <tr
              class="group/row border-t border-border transition-colors hover:bg-accent/30"
              :class="{
                'bg-primary/5 hover:bg-primary/10': isTargetSlot(slot),
                'cursor-pointer': slot.alternativeRoutes.length > 0,
              }"
              @click="slot.alternativeRoutes.length > 0 && toggleExpandRow(slot.timestamp)"
            >
              <!-- Expand toggle -->
              <td class="px-2 py-2.5">
                <button
                  v-if="slot.alternativeRoutes.length > 0"
                  class="rounded p-0.5 text-muted-foreground hover:text-foreground transition-opacity"
                  :class="[expandedRows.has(slot.timestamp) ? 'opacity-100' : 'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100']"
                  :title="expandedRows.has(slot.timestamp) ? t('results.hideAlternatives') : t('results.showAlternatives')"
                  @click.stop="toggleExpandRow(slot.timestamp)"
                >
                  <ChevronDown
                    class="h-3.5 w-3.5 transition-transform duration-200"
                    :class="{ 'rotate-180': expandedRows.has(slot.timestamp) }"
                  />
                </button>
              </td>

              <!-- Time slot -->
              <td class="whitespace-nowrap px-4 py-2.5 font-medium">
                <button 
                  class="group flex items-center gap-1.5 transition-colors hover:text-primary"
                  @click.stop="copyText(slot.time, `${slot.timestamp}-time`)"
                >
                  <span>{{ slot.time }}</span>
                  <Check v-if="copiedId === `${slot.timestamp}-time`" class="h-3 w-3 text-primary" />
                  <Copy v-else class="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-50" />
                </button>
              </td>

              <!-- Route summary (clickable → Google Maps) -->
              <td class="px-4 py-2.5">
                <a
                  :href="slot.selectedRoute.mapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group inline-flex items-center gap-1 text-foreground underline-offset-2 hover:underline"
                  :title="t('results.openInMaps')"
                  @click.stop
                >
                  <span>{{ slot.selectedRoute.summary }}</span>
                  <ExternalLink class="h-3 w-3 opacity-0 text-muted-foreground transition-opacity group-hover:opacity-100" />
                </a>
              </td>

              <!-- Distance -->
              <td class="whitespace-nowrap px-4 py-2.5 text-muted-foreground">
                <button
                  class="group flex items-center gap-1.5 transition-colors hover:text-foreground"
                  @click.stop="copyText(slot.selectedRoute.distanceText, `${slot.timestamp}-distance`)"
                >
                  <span>{{ slot.selectedRoute.distanceText }}</span>
                  <Check v-if="copiedId === `${slot.timestamp}-distance`" class="h-3 w-3 text-primary" />
                  <Copy v-else class="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-50" />
                </button>
              </td>

              <!-- Duration columns -->
              <!-- Duration columns (Animated) -->
              <td 
                v-if="hasOptimistic" 
                class="whitespace-nowrap transition-all duration-300"
                :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'w-0 px-0 py-0 opacity-0 border-none' : 'px-4 py-2.5'"
              >
                <div class="transition-all duration-300 overflow-hidden flex items-center" :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                  <button
                    class="group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors"
                    :class="isTargetSlot(slot) && (!isWrapped ? targetTrafficModel === 'optimistic' : true) ? 'font-semibold text-primary hover:bg-primary/10' : 'hover:bg-accent/50'"
                    @click.stop="copyText(formatDuration(slot.selectedRoute.durations.optimisticSeconds!), `${slot.timestamp}-opt`)"
                  >
                    <span>{{ formatDuration(slot.selectedRoute.durations.optimisticSeconds!) }}</span>
                    <Check v-if="copiedId === `${slot.timestamp}-opt`" class="h-3 w-3 shrink-0 text-primary" />
                    <Copy v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-50" />
                  </button>
                </div>
              </td>
              <td 
                v-if="hasBestGuess" 
                class="whitespace-nowrap transition-all duration-300"
                :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'w-0 px-0 py-0 opacity-0 border-none' : 'px-4 py-2.5'"
              >
                <div class="transition-all duration-300 overflow-hidden flex items-center" :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                  <button
                    class="group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors"
                    :class="isTargetSlot(slot) && (!isWrapped ? targetTrafficModel === 'best_guess' : true) ? 'font-semibold text-primary hover:bg-primary/10' : 'hover:bg-accent/50'"
                    @click.stop="copyText(formatDuration(slot.selectedRoute.durations.bestGuessSeconds!), `${slot.timestamp}-best`)"
                  >
                    <span>{{ formatDuration(slot.selectedRoute.durations.bestGuessSeconds!) }}</span>
                    <Check v-if="copiedId === `${slot.timestamp}-best`" class="h-3 w-3 shrink-0 text-primary" />
                    <Copy v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-50" />
                  </button>
                </div>
              </td>
              <td 
                v-if="hasPessimistic" 
                class="whitespace-nowrap transition-all duration-300"
                :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'w-0 px-0 py-0 opacity-0 border-none' : 'px-4 py-2.5'"
              >
                <div class="transition-all duration-300 overflow-hidden flex items-center" :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                  <button
                    class="group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors"
                    :class="isTargetSlot(slot) && (!isWrapped ? targetTrafficModel === 'pessimistic' : true) ? 'font-semibold text-primary hover:bg-primary/10' : 'hover:bg-accent/50'"
                    @click.stop="copyText(formatDuration(slot.selectedRoute.durations.pessimisticSeconds!), `${slot.timestamp}-pess`)"
                  >
                    <span>{{ formatDuration(slot.selectedRoute.durations.pessimisticSeconds!) }}</span>
                    <Check v-if="copiedId === `${slot.timestamp}-pess`" class="h-3 w-3 shrink-0 text-primary" />
                    <Copy v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-50" />
                  </button>
                </div>
              </td>

              <!-- Wrap toggle spacer -->
              <td class="w-8 px-2" />
            </tr>
            <!-- Expanded alternative routes (Animated) -->
            <tr
              v-for="(alt, altIndex) in slot.alternativeRoutes"
              :key="`${slot.timestamp}-alt-${altIndex}`"
              class="accordion-row bg-muted/30 text-muted-foreground"
              :class="{ 'is-open': expandedRows.has(slot.timestamp) }"
            >
              <td><div class="accordion-content"><div class="accordion-inner"><div class="px-2 py-2 border-t border-dashed border-border/50 h-full w-full"></div></div></div></td>
              <td><div class="accordion-content"><div class="accordion-inner"><div class="px-4 py-2 border-t border-dashed border-border/50 h-full w-full"></div></div></div></td>
              <td>
                <div class="accordion-content">
                  <div class="accordion-inner">
                    <div class="px-4 py-2 border-t border-dashed border-border/50 h-full w-full flex items-center">
                      <a
                        :href="alt.mapsUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 text-sm underline-offset-2 hover:underline"
                        @click.stop
                      >
                        <span>{{ alt.summary }}</span>
                        <ExternalLink class="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <div class="accordion-content">
                  <div class="accordion-inner">
                    <div class="whitespace-nowrap px-4 py-2 text-xs border-t border-dashed border-border/50 h-full w-full flex items-center">
                      <button
                        class="group flex items-center gap-1.5 transition-colors hover:text-foreground"
                        @click.stop="copyText(alt.distanceText, `${slot.timestamp}-alt-${altIndex}-distance`)"
                      >
                        <span>{{ alt.distanceText }}</span>
                        <Check v-if="copiedId === `${slot.timestamp}-alt-${altIndex}-distance`" class="h-3 w-3 text-primary" />
                        <Copy v-else class="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-50" />
                      </button>
                    </div>
                  </div>
                </div>
              </td>
              <td v-if="hasOptimistic" class="transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'w-0 px-0 py-0 opacity-0 border-none' : ''">
                <div class="accordion-content">
                  <div class="accordion-inner transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                    <div class="whitespace-nowrap border-t border-dashed border-border/50 h-full w-full flex items-center transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'optimistic' ? 'px-0 py-0' : 'px-4 py-2'">
                      <button
                        class="group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:bg-accent/50 text-xs"
                        @click.stop="copyText(formatDuration(alt.durations.optimisticSeconds!), `${slot.timestamp}-alt-${altIndex}-opt`)"
                      >
                        <span>{{ formatDuration(alt.durations.optimisticSeconds!) }}</span>
                        <Check v-if="copiedId === `${slot.timestamp}-alt-${altIndex}-opt`" class="h-3 w-3 shrink-0 text-primary" />
                        <Copy v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-50" />
                      </button>
                    </div>
                  </div>
                </div>
              </td>
              <td v-if="hasBestGuess" class="transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'w-0 px-0 py-0 opacity-0 border-none' : ''">
                <div class="accordion-content">
                  <div class="accordion-inner transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                    <div class="whitespace-nowrap border-t border-dashed border-border/50 h-full w-full flex items-center transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'best_guess' ? 'px-0 py-0' : 'px-4 py-2'">
                      <button
                        class="group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:bg-accent/50 text-xs"
                        @click.stop="copyText(formatDuration(alt.durations.bestGuessSeconds!), `${slot.timestamp}-alt-${altIndex}-best`)"
                      >
                        <span>{{ formatDuration(alt.durations.bestGuessSeconds!) }}</span>
                        <Check v-if="copiedId === `${slot.timestamp}-alt-${altIndex}-best`" class="h-3 w-3 shrink-0 text-primary" />
                        <Copy v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-50" />
                      </button>
                    </div>
                  </div>
                </div>
              </td>
              <td v-if="hasPessimistic" class="transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'w-0 px-0 py-0 opacity-0 border-none' : ''">
                <div class="accordion-content">
                  <div class="accordion-inner transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'max-w-0 opacity-0' : 'max-w-[200px] opacity-100'">
                    <div class="whitespace-nowrap border-t border-dashed border-border/50 h-full w-full flex items-center transition-all duration-300" :class="isWrapped && targetTrafficModel !== 'pessimistic' ? 'px-0 py-0' : 'px-4 py-2'">
                      <button
                        class="group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:bg-accent/50 text-xs"
                        @click.stop="copyText(formatDuration(alt.durations.pessimisticSeconds!), `${slot.timestamp}-alt-${altIndex}-pess`)"
                      >
                        <span>{{ formatDuration(alt.durations.pessimisticSeconds!) }}</span>
                        <Check v-if="copiedId === `${slot.timestamp}-alt-${altIndex}-pess`" class="h-3 w-3 shrink-0 text-primary" />
                        <Copy v-else class="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-50" />
                      </button>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Wrap toggle spacer -->
              <td>
                <div class="accordion-content">
                  <div class="accordion-inner">
                    <div class="px-2 py-2 border-t border-dashed border-border/50 h-full w-full flex items-center">
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </ScrollArea>
  </div>
</template>

<style scoped>
.accordion-row td {
  padding: 0 !important;
  border: none !important;
  vertical-align: top;
}

.accordion-content {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  visibility: hidden;
}

.accordion-row.is-open .accordion-content {
  grid-template-rows: 1fr;
  opacity: 1;
  visibility: visible;
}

.accordion-inner {
  overflow: hidden;
}
</style>
