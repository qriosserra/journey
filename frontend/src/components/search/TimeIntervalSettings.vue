<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Clock, Timer, Save, BookmarkPlus, Edit2 } from 'lucide-vue-next'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { fetchTimePairs, reorderTimePairs } from '@/api/timePairs'
import SaveTimePairDialog from './SaveTimePairDialog.vue'
import type { CustomTimePair } from '@/types/directions'

const { t } = useI18n()

const startTime = defineModel<string>('startTime', { default: '06:00' })
const endTime = defineModel<string>('endTime', { default: '10:00' })
const tripMode = defineModel<'depart_at' | 'arrive_by'>('tripMode', {
  default: 'depart_at',
})

const emit = defineEmits<{
  selectTimePair: [pair: CustomTimePair]
}>()

const customTimePairs = ref<CustomTimePair[]>([])
const showTimePairDropdown = ref(false)
const activeTimeField = ref<'start' | 'end'>('start')
const showSaveModal = ref(false)
const editingTimePair = ref<CustomTimePair | null>(null)

const DEFAULT_PAIRS_KEY = 'journey_default_time_pairs'

function getDefaultTimePairs(): CustomTimePair[] {
  const saved = localStorage.getItem(DEFAULT_PAIRS_KEY)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch {
      // ignore
    }
  }
  return [
    { id: -1, label: 'morning', start_time: '06:00', end_time: '10:00' },
    { id: -2, label: 'evening', start_time: '15:00', end_time: '19:00' },
  ]
}

const defaultTimePairs = ref<CustomTimePair[]>(getDefaultTimePairs())

async function loadTimePairs() {
  try {
    customTimePairs.value = await fetchTimePairs()
  } catch {
    customTimePairs.value = []
  }
}

onMounted(async () => {
  loadTimePairs()
})

function selectTimePair(pair: CustomTimePair) {
  startTime.value = pair.start_time
  endTime.value = pair.end_time
  showTimePairDropdown.value = false
  if (pair.id > 0) {
    emit('selectTimePair', pair)
  }
}

/** Get translated label for built-in pairs, raw label for custom ones */
function getTimePairLabel(pair: CustomTimePair): string {
  if (pair.id < 0 && (pair.label === 'morning' || pair.label === 'evening')) {
    return t(`search.timePairs.${pair.label}`)
  }
  return pair.label
}

let hideTimeout: number | undefined

function delayHideTimePairDropdown() {
  hideTimeout = window.setTimeout(() => {
    if (showSaveModal.value) return
    showTimePairDropdown.value = false
  }, 200)
}

function handleTimeFocus(field: 'start' | 'end') {
  if (hideTimeout) clearTimeout(hideTimeout)
  activeTimeField.value = field
  showTimePairDropdown.value = true
}

function openSaveModal(pair?: CustomTimePair) {
  showTimePairDropdown.value = false
  editingTimePair.value = pair || null
  showSaveModal.value = true
}

function handleSavedTimePair() {
  loadTimePairs()
}

function handleUpdateLocalPair(pair: CustomTimePair) {
  const index = defaultTimePairs.value.findIndex(p => p.id === pair.id)
  if (index !== -1) {
    defaultTimePairs.value[index] = { ...pair }
    localStorage.setItem(DEFAULT_PAIRS_KEY, JSON.stringify(defaultTimePairs.value))
    
    // Update currently selected if it matches
    if (startTime.value === defaultTimePairs.value[index].start_time && endTime.value === defaultTimePairs.value[index].end_time) {
      // Actually we just updated it, maybe we want to keep the new times
      startTime.value = pair.start_time
      endTime.value = pair.end_time
    }
  }
}

function handleDeleteLocalPair(id: number) {
  defaultTimePairs.value = defaultTimePairs.value.filter(p => p.id !== id)
  localStorage.setItem(DEFAULT_PAIRS_KEY, JSON.stringify(defaultTimePairs.value))
}

// Drag and drop state
const draggedItemIndex = ref<number | null>(null)

function onDragStart(index: number, event: DragEvent) {
  draggedItemIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', index.toString())
  }
}

function onDragEnter(hoverIndex: number) {
  if (draggedItemIndex.value === null || draggedItemIndex.value === hoverIndex) {
    return
  }
  const item = customTimePairs.value[draggedItemIndex.value]
  customTimePairs.value.splice(draggedItemIndex.value, 1)
  customTimePairs.value.splice(hoverIndex, 0, item)
  draggedItemIndex.value = hoverIndex
}

async function onDrop() {
  if (draggedItemIndex.value === null) return
  draggedItemIndex.value = null
  const ids = customTimePairs.value.map((p) => p.id)
  try {
    customTimePairs.value = await reorderTimePairs(ids)
  } catch (e) {
    console.error('Failed to reorder time pairs', e)
    await loadTimePairs()
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="relative flex items-end gap-2">
      <div class="grid grid-cols-3 gap-2 flex-1 items-end">
      <!-- Trip mode select -->
      <div class="flex-1">
        <div class="mb-1 block h-4"></div>
        <Select v-model="tripMode">
          <SelectTrigger id="trip-mode-select" class="w-full bg-background !h-10 px-2 text-sm">
            <SelectValue :placeholder="t('search.departAt')" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="depart_at">{{ t('search.departAt') }}</SelectItem>
              <SelectItem value="arrive_by">{{ t('search.arriveBy') }}</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <!-- Start Time -->
      <div class="flex-1">
        <label for="start-time" class="mb-1 block text-xs font-medium text-muted-foreground whitespace-nowrap">
          {{ t('search.startTime') }}
        </label>
        <div class="relative">
          <Clock class="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="start-time"
            v-model="startTime"
            type="time"
            class="h-10 w-full rounded-md border border-input bg-background pl-7 pr-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            @focus="handleTimeFocus('start')"
            @blur="delayHideTimePairDropdown"
          />
        </div>
      </div>

      <!-- End Time -->
      <div class="flex-1">
        <label for="end-time" class="mb-1 block text-xs font-medium text-muted-foreground whitespace-nowrap">
          {{ t('search.endTime') }}
        </label>
        <div class="relative">
          <Clock class="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="end-time"
            v-model="endTime"
            type="time"
            class="h-10 w-full rounded-md border border-input bg-background pl-7 pr-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            @focus="handleTimeFocus('end')"
            @blur="delayHideTimePairDropdown"
          />
        </div>
      </div>
      </div>

      <!-- Saved Time Pairs Dropdown -->
      <div
        v-if="showTimePairDropdown"
        class="absolute top-full z-10 mt-1 w-max min-w-48 max-w-[calc(100vw-2rem)] rounded-md border border-border bg-popover p-1 shadow-md"
        :style="{ 
          left: activeTimeField === 'start' ? 'calc(33.333% + 0.166rem)' : 'auto',
          right: activeTimeField === 'end' ? '0' : 'auto'
        }"
      >
          <div class="flex items-center justify-between px-2 py-1 mb-1">
            <span class="text-xs font-medium text-muted-foreground">
              {{ t('search.savedTimePairs') }}
            </span>
            <button
              class="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              :title="t('search.saveTimePair')"
              @mousedown.stop.prevent="openSaveModal"
            >
              <BookmarkPlus class="h-3.5 w-3.5" />
            </button>
          </div>

          <!-- Default Time Pairs -->
          <div
            v-for="pair in defaultTimePairs"
            :key="pair.id"
            role="button"
            tabindex="0"
            class="group flex w-full items-center justify-between gap-4 rounded px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent cursor-pointer"
            @click="selectTimePair(pair)"
            @keydown.enter="selectTimePair(pair)"
          >
            <div class="flex items-center justify-between gap-4 flex-1 overflow-hidden">
              <span class="font-medium truncate">{{ getTimePairLabel(pair) }}</span>
              <span class="text-xs text-muted-foreground whitespace-nowrap">
                {{ pair.start_time }} – {{ pair.end_time }}
              </span>
            </div>
            <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                class="p-0.5 text-muted-foreground hover:text-foreground"
                :title="t('common.edit')"
                @click.stop.prevent="openSaveModal(pair)"
              >
                <Edit2 class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          
          <!-- Custom Time Pairs -->
          <div
            v-for="(pair, index) in customTimePairs"
            :key="pair.id"
            role="button"
            tabindex="0"
            class="group flex w-full items-center justify-between gap-4 rounded px-2 py-1.5 text-sm text-popover-foreground transition-all hover:bg-accent cursor-pointer"
            :class="{ 'opacity-50': draggedItemIndex === index }"
            draggable="true"
            @click="selectTimePair(pair)"
            @keydown.enter="selectTimePair(pair)"
            @dragstart="onDragStart(index, $event)"
            @dragenter="onDragEnter(index)"
            @dragover.prevent
            @drop="onDrop"
            @dragend="draggedItemIndex = null"
          >
            <div class="flex items-center justify-between gap-4 flex-1 overflow-hidden">
              <span class="font-medium truncate">{{ pair.label }}</span>
              <span class="text-xs text-muted-foreground whitespace-nowrap">
                {{ pair.start_time }} – {{ pair.end_time }}
              </span>
            </div>
            <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                class="p-0.5 text-muted-foreground hover:text-foreground"
                :title="t('common.edit')"
                @click.stop.prevent="openSaveModal(pair)"
              >
                <Edit2 class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
    </div>

    <SaveTimePairDialog
      v-if="showSaveModal"
      :start-time="startTime"
      :end-time="endTime"
      :editing-pair="editingTimePair"
      @close="showSaveModal = false"
      @saved="handleSavedTimePair"
      @update-local="handleUpdateLocalPair"
      @delete-local="handleDeleteLocalPair"
    />
  </div>
</template>

<style scoped>
input[type="time"]::-webkit-calendar-picker-indicator {
  display: none;
}
</style>
