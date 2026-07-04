<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import AppLayout from '@/components/layout/AppLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import SearchForm from '@/components/search/SearchForm.vue'
import ResultsTable from '@/components/results/ResultsTable.vue'
import ResultsChart from '@/components/results/ResultsChart.vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table2, AreaChart } from 'lucide-vue-next'
import type { AnalyzeRoutesResponse, SearchFormState } from '@/types/directions'

const { t } = useI18n()

const results = ref<AnalyzeRoutesResponse | null>(null)
const isLoading = ref(false)
const searchFormRef = ref<InstanceType<typeof SearchForm> | null>(null)

/** Default form state for when ref isn't ready yet */
const defaultFormState: SearchFormState = {
  origin: '',
  destination: '',
  startTime: '06:00',
  endTime: '10:00',
  interval: 15,
  dayType: 'weekdays',
  tripMode: 'depart_at',
  targetTrafficModel: 'pessimistic',
  includeOptimistic: true,
  includeBestGuess: true,
  includePessimistic: true,
  selectedTrafficModelDuration: 'longest',
  alternativeRoutesEnabled: true,
  selectedAlternativeRouteDuration: 'shortest',
  departureLocationId: null,
  destinationLocationId: null,
  customTimePairId: null,
}

function handleResults(data: AnalyzeRoutesResponse) {
  results.value = data
}

function handleLoading(loading: boolean) {
  isLoading.value = loading
}

const sidebarWidth = ref(426)
const isDragging = ref(false)

function startResize(e: MouseEvent) {
  isDragging.value = true
  document.body.style.cursor = 'col-resize'
  window.addEventListener('mousemove', resize)
  window.addEventListener('mouseup', stopResize)
}

function resize(e: MouseEvent) {
  if (!isDragging.value) return
  const newWidth = e.clientX
  // Clamp width between 300px and 800px
  if (newWidth >= 300 && newWidth <= 800) {
    sidebarWidth.value = newWidth
  }
}

function stopResize() {
  isDragging.value = false
  document.body.style.cursor = ''
  window.removeEventListener('mousemove', resize)
  window.removeEventListener('mouseup', stopResize)
}

function resetSidebarWidth() {
  sidebarWidth.value = 426
}
</script>

<template>
  <AppLayout>
    <div class="flex flex-col md:flex-row h-full w-full">
      <!-- Sidebar / Search form -->
      <div 
        class="w-full md:[width:var(--sidebar-width)] shrink-0 border-r border-border bg-card overflow-x-hidden overflow-y-auto flex flex-col relative"
        :class="{ 'transition-[width] duration-300 ease-in-out': !isDragging }"
        :style="{ '--sidebar-width': sidebarWidth + 'px' }"
      >
        <div class="p-4 flex flex-col gap-4 flex-1">
          <AppHeader />
          <SearchForm
            ref="searchFormRef"
            @results="handleResults"
            @loading="handleLoading"
          />
        </div>

        <!-- Resizer Handle -->
        <div 
          class="hidden md:block absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-primary/20 active:bg-primary/40 transition-colors z-50 select-none"
          @mousedown.prevent="startResize"
          @dblclick="resetSidebarWidth"
        ></div>
      </div>

      <!-- Main Area / Results -->
      <div class="flex-1 bg-muted/10 p-4 md:p-6 overflow-hidden flex flex-col">
        <Tabs default-value="table" class="flex flex-col flex-1 min-h-0">
          <TabsList class="w-fit">
            <TabsTrigger value="table" class="flex items-center gap-1.5">
              <Table2 class="h-4 w-4" />
              {{ t('results.table') }}
            </TabsTrigger>
            <TabsTrigger value="chart" class="flex items-center gap-1.5">
              <AreaChart class="h-4 w-4" />
              {{ t('results.chart') }}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="table" class="flex-1 min-h-0 mt-2">
            <ResultsTable
              class="h-full"
              :results="results"
              :is-loading="isLoading"
              :target-traffic-model="(searchFormRef?.form ?? defaultFormState).targetTrafficModel"
              :selected-duration="(searchFormRef?.form ?? defaultFormState).selectedTrafficModelDuration"
            />
          </TabsContent>

          <TabsContent value="chart" class="flex-1 min-h-0 mt-2">
            <ResultsChart
              class="h-full"
              :results="results"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  </AppLayout>
</template>

