<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { ArrowUpDown, X, MapPin, Check, Loader2, BookmarkPlus, Edit2, GripVertical } from 'lucide-vue-next'
import { fetchLocations, createLocation, deleteLocation, updateLocation, reorderLocations } from '@/api/locations'
import { validateLocation, fetchAutocomplete } from '@/api/directions'
import type { SavedLocation } from '@/types/directions'

const { t } = useI18n()

const props = defineProps<{
  isMultiJourney?: boolean
}>()

const departure = defineModel<string>('departure', { default: '' })
const destination = defineModel<string>('destination', { default: '' })

const displayDeparture = computed({
  get() {
    const loc = savedLocations.value.find(l => l.address === departure.value)
    return loc ? loc.label : departure.value
  },
  set(val) {
    const loc = savedLocations.value.find(l => l.label === val)
    departure.value = loc ? loc.address : val
  }
})

const displayDestination = computed({
  get() {
    const loc = savedLocations.value.find(l => l.address === destination.value)
    return loc ? loc.label : destination.value
  },
  set(val) {
    const loc = savedLocations.value.find(l => l.label === val)
    destination.value = loc ? loc.address : val
  }
})

const emit = defineEmits<{
  selectDepartureLocation: [location: SavedLocation]
  selectDestinationLocation: [location: SavedLocation]
}>()

const savedLocations = ref<SavedLocation[]>([])
const showDepartureDropdown = ref(false)
const showDestinationDropdown = ref(false)
const isSwapping = ref(false)

const departureContainer = ref<HTMLElement | null>(null)
const destinationContainer = ref<HTMLElement | null>(null)

onClickOutside(departureContainer, () => {
  showDepartureDropdown.value = false
})

onClickOutside(destinationContainer, () => {
  showDestinationDropdown.value = false
})

const isDepartureValidating = ref(false)
const isDepartureValid = ref(false)
const isDestinationValidating = ref(false)
const isDestinationValid = ref(false)

const departurePredictions = ref<{ placeId: string; description: string }[]>([])
const destinationPredictions = ref<{ placeId: string; description: string }[]>([])

let departureTimeout: number | undefined
watch(departure, (newVal) => {
  isDepartureValid.value = false
  if (!newVal) {
    isDepartureValidating.value = false
    departurePredictions.value = []
    return
  }
  isDepartureValidating.value = true
  clearTimeout(departureTimeout)
  departureTimeout = window.setTimeout(async () => {
    const [isValid, predictions] = await Promise.all([
      validateLocation(newVal),
      fetchAutocomplete(newVal)
    ])
    isDepartureValid.value = isValid
    departurePredictions.value = predictions
    isDepartureValidating.value = false
  }, 500)
}, { immediate: true })

let destinationTimeout: number | undefined
watch(destination, (newVal) => {
  isDestinationValid.value = false
  if (!newVal) {
    isDestinationValidating.value = false
    destinationPredictions.value = []
    return
  }
  isDestinationValidating.value = true
  clearTimeout(destinationTimeout)
  destinationTimeout = window.setTimeout(async () => {
    const [isValid, predictions] = await Promise.all([
      validateLocation(newVal),
      fetchAutocomplete(newVal)
    ])
    isDestinationValid.value = isValid
    destinationPredictions.value = predictions
    isDestinationValidating.value = false
  }, 500)
}, { immediate: true })

onMounted(async () => {
  try {
    savedLocations.value = await fetchLocations()
  } catch {
    // Silently fail — saved locations are optional
  }
})

const showSaveModal = ref(false)
const saveLabelInput = ref('')
const saveAddressContext = ref('')
const editingLocationId = ref<number | null>(null)

function openSaveModal(address?: string) {
  saveAddressContext.value = address || ''
  saveLabelInput.value = ''
  editingLocationId.value = null
  showSaveModal.value = true
}

function openEditModal(loc: SavedLocation, event: MouseEvent) {
  event.stopPropagation()
  saveAddressContext.value = loc.address
  saveLabelInput.value = loc.label
  editingLocationId.value = loc.id
  showSaveModal.value = true
}

function cancelSaveLocation() {
  showSaveModal.value = false
  saveAddressContext.value = ''
  saveLabelInput.value = ''
  editingLocationId.value = null
}

async function confirmSaveLocation() {
  if (!saveLabelInput.value.trim() || !saveAddressContext.value) return
  
  try {
    if (editingLocationId.value !== null) {
      await updateLocation(editingLocationId.value, {
        label: saveLabelInput.value.trim(),
        address: saveAddressContext.value.trim()
      })
    } else {
      await createLocation({
        label: saveLabelInput.value.trim(),
        address: saveAddressContext.value,
        latitude: 0,
        longitude: 0,
      })
    }
    savedLocations.value = await fetchLocations()
    cancelSaveLocation()
  } catch (e) {
    console.error('Failed to save location', e)
  }
}

async function removeLocationAndClose(id: number) {
  try {
    await deleteLocation(id)
    savedLocations.value = await fetchLocations()
    cancelSaveLocation()
  } catch (e) {
    console.error('Failed to delete location', e)
  }
}

function swapLocations() {
  if (isSwapping.value) return
  isSwapping.value = true
  
  setTimeout(() => {
    const temp = departure.value
    departure.value = destination.value
    destination.value = temp
    isSwapping.value = false
  }, 300)
}

function clearDeparture() {
  departure.value = ''
}

function clearDestination() {
  destination.value = ''
}

function selectDepartureLocation(location: SavedLocation) {
  departure.value = location.address
  showDepartureDropdown.value = false
  emit('selectDepartureLocation', location)
}

function selectDestinationLocation(location: SavedLocation) {
  destination.value = location.address
  showDestinationDropdown.value = false
  emit('selectDestinationLocation', location)
}

function selectDeparturePrediction(pred: { placeId: string; description: string }) {
  departure.value = pred.description
  showDepartureDropdown.value = false
}

function selectDestinationPrediction(pred: { placeId: string; description: string }) {
  destination.value = pred.description
  showDestinationDropdown.value = false
}

// Drag and drop state
const draggedItemIndex = ref<number | null>(null)

function onDragStart(index: number, event: DragEvent) {
  draggedItemIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    // Required for Firefox
    event.dataTransfer.setData('text/plain', index.toString())
  }
}

function onDragEnter(hoverIndex: number) {
  if (draggedItemIndex.value === null || draggedItemIndex.value === hoverIndex) {
    return
  }
  
  const item = savedLocations.value[draggedItemIndex.value]
  savedLocations.value.splice(draggedItemIndex.value, 1)
  savedLocations.value.splice(hoverIndex, 0, item)
  
  draggedItemIndex.value = hoverIndex
}

async function onDrop() {
  if (draggedItemIndex.value === null) return
  draggedItemIndex.value = null
  
  const locationIds = savedLocations.value.map(l => l.id)
  try {
    savedLocations.value = await reorderLocations(locationIds)
  } catch (e) {
    console.error('Failed to reorder locations', e)
    savedLocations.value = await fetchLocations()
  }
}
</script>

<template>
    <div class="flex flex-col relative" :class="{ 'gap-2': !props.isMultiJourney }">
      <!-- Departure -->
      <div class="relative" ref="departureContainer">
        <label for="departure-input" class="mb-1 block text-xs font-medium text-muted-foreground">
          {{ props.isMultiJourney ? t('search.baseLocation') : t('search.departure') }}
        </label>
        <div class="relative group" :class="{ 'animate-swap-down': isSwapping }">
          <MapPin class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="departure-input"
            v-model="displayDeparture"
            type="text"
            autocomplete="off"
            :placeholder="t('search.departurePlaceholder')"
            class="h-10 w-full rounded-md border border-input bg-background pl-9 pr-20 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            @focus="showDepartureDropdown = true"
            @keydown.esc="showDepartureDropdown = false"
            @keydown.tab="showDepartureDropdown = false"
          />
          <div class="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <div class="pointer-events-none flex items-center">
              <Loader2 v-if="isDepartureValidating" class="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              <Check v-else-if="isDepartureValid && departure" class="h-4 w-4 text-green-500" />
            </div>
          </div>
          <button
            v-if="departure"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            :title="t('search.clear')"
            @click="clearDeparture"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
        <div
          v-if="showDepartureDropdown"
          class="absolute top-full z-30 mt-1 w-full rounded-md border border-border bg-popover p-1 shadow-md"
        >
          <template v-if="displayDeparture">
            <div class="flex items-center justify-between px-2 py-1 mb-1">
              <span class="text-xs font-medium text-muted-foreground">
                Places
              </span>
              <button
                v-if="departure && !savedLocations.some(l => l.address === departure)"
                class="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                :title="t('locations.save')"
                @mousedown.stop.prevent="openSaveModal(departure)"
              >
                <BookmarkPlus class="h-3.5 w-3.5" />
              </button>
            </div>
            <template v-if="departurePredictions.length > 0">
              <div
                v-for="pred in departurePredictions"
                :key="pred.placeId"
                class="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent cursor-pointer transition-colors"
                @mousedown.stop.prevent="selectDeparturePrediction(pred)"
              >
                <MapPin class="h-4 w-4 text-muted-foreground shrink-0" />
                <span class="truncate">{{ pred.description }}</span>
              </div>
            </template>
            <template v-else>
              <div class="px-2 py-2 text-center text-sm text-muted-foreground">
                <Loader2 v-if="isDepartureValidating" class="h-4 w-4 animate-spin mx-auto" />
                <span v-else>No places found</span>
              </div>
            </template>
          </template>
          <template v-else>
          <div class="flex items-center justify-between px-2 py-1 mb-1">
            <span class="text-xs font-medium text-muted-foreground">
              {{ t('search.savedLocations') }}
            </span>
            <button
              v-if="!departure || !savedLocations.some(l => l.address === departure)"
              class="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              :title="t('locations.save')"
              @mousedown.stop.prevent="openSaveModal(departure)"
            >
              <BookmarkPlus class="h-3.5 w-3.5" />
            </button>
          </div>
          <TransitionGroup name="drag-reorder" tag="div">
            <div
              v-for="(loc, index) in savedLocations"
              :key="loc.id"
              class="group flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent cursor-pointer transition-colors"
              :class="{ 'opacity-50': draggedItemIndex === index }"
              draggable="true"
              @dragstart="onDragStart(index, $event)"
              @dragover.prevent
              @dragenter.prevent="onDragEnter(index)"
              @drop.prevent="onDrop"
              @click="selectDepartureLocation(loc)"
            >
              <div class="flex items-center gap-2 overflow-hidden w-full">
                <div class="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center text-muted-foreground">
                  <MapPin class="absolute h-3.5 w-3.5 transition-opacity opacity-100 group-hover:opacity-0" />
                  <GripVertical class="absolute h-3.5 w-3.5 transition-opacity opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing" />
                </div>
                <div class="flex flex-col overflow-hidden leading-tight">
                  <span class="font-medium truncate">{{ loc.label }}</span>
                  <span class="text-[10px] text-muted-foreground truncate">{{ loc.address }}</span>
                </div>
              </div>
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  class="p-0.5 text-muted-foreground hover:text-foreground"
                  :title="t('common.edit')"
                  @mousedown.stop.prevent="openEditModal(loc, $event)"
                >
                  <Edit2 class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </TransitionGroup>
          </template>
        </div>
      </div>

      <button
        v-if="!props.isMultiJourney"
        id="swap-locations"
        type="button"
        class="absolute right-0 top-[74px] z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        :class="{ 'animate-spin-fast': isSwapping }"
        :title="t('search.swap')"
        @click="swapLocations"
      >
        <ArrowUpDown class="h-4 w-4" />
      </button>

      <!-- Destination (only in 2-location mode) -->
      <div v-if="!props.isMultiJourney" class="relative mt-0" ref="destinationContainer">
        <label for="destination-input" class="mb-1 block text-xs font-medium text-muted-foreground">
          {{ t('search.destination') }}
        </label>
        <div class="relative group" :class="{ 'animate-swap-up': isSwapping }">
          <MapPin class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="destination-input"
            v-model="displayDestination"
            type="text"
            autocomplete="off"
            :placeholder="t('search.destinationPlaceholder')"
            class="h-10 w-full rounded-md border border-input bg-background pl-9 pr-20 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            @focus="showDestinationDropdown = true"
            @keydown.esc="showDestinationDropdown = false"
            @keydown.tab="showDestinationDropdown = false"
          >
          <div class="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <div class="pointer-events-none flex items-center">
              <Loader2 v-if="isDestinationValidating" class="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              <Check v-else-if="isDestinationValid && destination" class="h-4 w-4 text-green-500" />
            </div>
          </div>
          <button
            v-if="destination"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            :title="t('search.clear')"
            @click="clearDestination"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
        <div
          v-if="showDestinationDropdown"
          class="absolute top-full z-30 mt-1 w-full rounded-md border border-border bg-popover p-1 shadow-md"
        >
          <template v-if="displayDestination">
            <div class="flex items-center justify-between px-2 py-1 mb-1">
              <span class="text-xs font-medium text-muted-foreground">
                Places
              </span>
              <button
                v-if="destination && !savedLocations.some(l => l.address === destination)"
                class="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                :title="t('locations.save')"
                @mousedown.stop.prevent="openSaveModal(destination)"
              >
                <BookmarkPlus class="h-3.5 w-3.5" />
              </button>
            </div>
            <template v-if="destinationPredictions.length > 0">
              <div
                v-for="pred in destinationPredictions"
                :key="pred.placeId"
                class="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent cursor-pointer transition-colors"
                @mousedown.stop.prevent="selectDestinationPrediction(pred)"
              >
                <MapPin class="h-4 w-4 text-muted-foreground shrink-0" />
                <span class="truncate">{{ pred.description }}</span>
              </div>
            </template>
            <template v-else>
              <div class="px-2 py-2 text-center text-sm text-muted-foreground">
                <Loader2 v-if="isDestinationValidating" class="h-4 w-4 animate-spin mx-auto" />
                <span v-else>No places found</span>
              </div>
            </template>
          </template>
          <template v-else>
          <div class="flex items-center justify-between px-2 py-1 mb-1">
            <span class="text-xs font-medium text-muted-foreground">
              {{ t('search.savedLocations') }}
            </span>
            <button
              v-if="!destination || !savedLocations.some(l => l.address === destination)"
              class="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              :title="t('locations.save')"
              @mousedown.stop.prevent="openSaveModal(destination)"
            >
              <BookmarkPlus class="h-3.5 w-3.5" />
            </button>
          </div>
          <TransitionGroup name="drag-reorder" tag="div">
            <div
              v-for="(loc, index) in savedLocations"
              :key="loc.id"
              class="group flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent cursor-pointer transition-colors"
              :class="{ 'opacity-50': draggedItemIndex === index }"
              draggable="true"
              @dragstart="onDragStart(index, $event)"
              @dragover.prevent
              @dragenter.prevent="onDragEnter(index)"
              @drop.prevent="onDrop"
              @click="selectDestinationLocation(loc)"
            >
              <div class="flex items-center gap-2 overflow-hidden w-full">
                <div class="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center text-muted-foreground">
                  <MapPin class="absolute h-3.5 w-3.5 transition-opacity opacity-100 group-hover:opacity-0" />
                  <GripVertical class="absolute h-3.5 w-3.5 transition-opacity opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing" />
                </div>
                <div class="flex flex-col overflow-hidden leading-tight">
                  <span class="font-medium truncate">{{ loc.label }}</span>
                  <span class="text-[10px] text-muted-foreground truncate">{{ loc.address }}</span>
                </div>
              </div>
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  class="p-0.5 text-muted-foreground hover:text-foreground"
                  :title="t('common.edit')"
                  @mousedown.stop.prevent="openEditModal(loc, $event)"
                >
                  <Edit2 class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </TransitionGroup>
          </template>
        </div>
      </div>

    <!-- Save Location Modal -->
    <div v-if="showSaveModal" class="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div class="w-full max-w-sm rounded-lg border bg-card p-6 shadow-lg">
        <h3 class="mb-4 text-lg font-semibold">{{ editingLocationId !== null ? t('common.edit') : t('locations.save') }}</h3>
        <div class="mb-4">
          <label class="mb-1 block text-sm font-medium">{{ t('locations.label') }}</label>
          <input
            v-model="saveLabelInput"
            type="text"
            class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            :placeholder="t('locations.labelPlaceholder')"
            @keydown.enter="confirmSaveLocation"
          />
        </div>
        <div class="mb-6">
          <label class="mb-1 block text-sm font-medium">{{ t('locations.address') }}</label>
          <input
            v-model="saveAddressContext"
            type="text"
            class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            :placeholder="t('locations.addressPlaceholder')"
            @keydown.enter="confirmSaveLocation"
          />
        </div>
        <div class="flex items-center justify-between mt-2">
          <button
            v-if="editingLocationId !== null"
            class="rounded-md px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
            @click="removeLocationAndClose(editingLocationId)"
          >
            {{ t('common.delete') }}
          </button>
          <div v-else></div>
          <div class="flex justify-end gap-2">
            <button
              class="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
              @click="cancelSaveLocation"
            >
              {{ t('common.cancel') }}
            </button>
            <button
              class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="!saveLabelInput.trim() || !saveAddressContext.trim()"
              @click="confirmSaveLocation"
            >
              {{ t('common.save') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes swapDown {
  0% { transform: translateY(0); }
  50% { transform: translateY(34px) scale(0.95); opacity: 0.8; }
  100% { transform: translateY(68px); }
}
@keyframes swapUp {
  0% { transform: translateY(0); }
  50% { transform: translateY(-34px) scale(1.05); z-index: 10; }
  100% { transform: translateY(-68px); z-index: 10; }
}
@keyframes spinFast {
  0% { transform: translateY(-50%) rotate(0deg); }
  100% { transform: translateY(-50%) rotate(180deg); }
}

.animate-swap-down {
  animation: swapDown 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
.animate-swap-up {
  animation: swapUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
.animate-spin-fast {
  animation: spinFast 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

/* Smooth FLIP animation when rows shift during drag reorder */
.drag-reorder-move {
  transition: transform 0.2s ease;
}
</style>
