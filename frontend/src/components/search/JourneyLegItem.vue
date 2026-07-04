<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { MapPin, Loader2, X, Check, BookmarkPlus } from 'lucide-vue-next'
import { onClickOutside } from '@vueuse/core'
import { fetchLocations } from '@/api/locations'
import { validateLocation, fetchAutocomplete } from '@/api/directions'
import type { JourneyLeg, SavedLocation } from '@/types/directions'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import TimeIntervalSettings from './TimeIntervalSettings.vue'

const props = defineProps<{
  index: number;
}>()

const leg = defineModel<JourneyLeg>({ required: true })
const emit = defineEmits<{ remove: [] }>()

const { t } = useI18n()

const showDropdown = ref(false)
const container = ref<HTMLElement | null>(null)
onClickOutside(container, () => { showDropdown.value = false })

const isValidating = ref(false)
const isValid = ref(false)
const predictions = ref<{ placeId: string; description: string }[]>([])

const savedLocations = ref<SavedLocation[]>([])
onMounted(async () => {
  savedLocations.value = await fetchLocations()
})

const displayAddress = computed({
  get() {
    const loc = savedLocations.value.find(l => l.address === leg.value.address)
    return loc ? loc.label : leg.value.address
  },
  set(val) {
    const loc = savedLocations.value.find(l => l.label === val)
    leg.value.address = loc ? loc.address : val
  }
})

let timeout: number | undefined
watch(() => leg.value.address, (newVal) => {
  isValid.value = false
  if (!newVal) {
    isValidating.value = false
    predictions.value = []
    return
  }
  isValidating.value = true
  clearTimeout(timeout)
  timeout = window.setTimeout(async () => {
    const [valid, preds] = await Promise.all([
      validateLocation(newVal),
      fetchAutocomplete(newVal)
    ])
    isValid.value = valid
    predictions.value = preds
    isValidating.value = false
  }, 500)
}, { immediate: true })

function selectPrediction(pred: any) {
  leg.value.address = pred.description
  showDropdown.value = false
}
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-4 flex flex-col gap-4 relative shadow-sm">
    <!-- First row: Location & Type -->
    <div class="flex gap-4 items-end">
      <!-- Type selector -->
      <div class="shrink-0">
        <label class="mb-1 block text-xs font-medium text-muted-foreground">Location {{ index }} is a</label>
        <Select v-model="leg.type">
          <SelectTrigger class="w-full bg-background !h-10 px-3 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="destination">{{ t('search.destination') }}</SelectItem>
              <SelectItem value="departure">{{ t('search.departure') }}</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <!-- Location Input -->
      <div class="flex-1 relative" ref="container">
        <div class="flex items-center justify-between mb-1">
          <label class="block text-xs font-medium text-muted-foreground">Address</label>
          <button @click="emit('remove')" type="button" class="text-muted-foreground hover:text-destructive transition-colors p-1 -mr-2 -mt-2" title="Remove location">
            <X class="h-4 w-4" />
          </button>
        </div>
        <div class="relative group">
          <MapPin class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            v-model="displayAddress"
            type="text"
            autocomplete="off"
            :placeholder="t('search.destinationPlaceholder')"
            class="h-10 w-full rounded-md border border-input bg-background pl-9 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            @focus="showDropdown = true"
          />
          <div class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center transition-opacity group-hover:opacity-0">
            <Loader2 v-if="isValidating" class="h-3.5 w-3.5 animate-spin text-muted-foreground" />
            <Check v-else-if="isValid && leg.address" class="h-4 w-4 text-emerald-500" />
          </div>
          <button
            v-if="leg.address"
            type="button"
            class="absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity bg-background"
            :title="t('search.clear')"
            @click="leg.address = ''"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
        <!-- Dropdown -->
        <div v-if="showDropdown" class="absolute z-20 mt-1 w-full rounded-md border border-border bg-popover p-1 shadow-md">
          <template v-if="displayAddress">
            <div
              v-for="pred in predictions"
              :key="pred.placeId"
              class="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent cursor-pointer text-popover-foreground"
              @mousedown.stop.prevent="selectPrediction(pred)"
            >
              <MapPin class="h-4 w-4 text-muted-foreground shrink-0" />
              <span class="truncate">{{ pred.description }}</span>
            </div>
          </template>
          <template v-else>
            <div class="flex items-center justify-between px-2 py-1 mb-1">
              <span class="text-xs font-medium text-muted-foreground">
                {{ t('search.savedLocations') }}
              </span>
            </div>
            <div
              v-for="loc in savedLocations"
              :key="loc.id"
              class="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent cursor-pointer text-popover-foreground"
              @mousedown.stop.prevent="leg.address = loc.address; showDropdown = false"
            >
              <MapPin class="h-4 w-4 text-muted-foreground shrink-0" />
              <div class="flex flex-col overflow-hidden leading-tight">
                <span class="font-medium truncate">{{ loc.label }}</span>
                <span class="text-[10px] text-muted-foreground truncate">{{ loc.address }}</span>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Second row: Time Interval Settings -->
    <TimeIntervalSettings
      v-model:start-time="leg.startTime"
      v-model:end-time="leg.endTime"
      v-model:trip-mode="leg.tripMode"
      @select-time-pair="leg.customTimePairId = $event.id"
    />
  </div>
</template>
