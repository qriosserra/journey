<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Search, Loader2, AlertCircle, Plus } from 'lucide-vue-next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import LocationInputs from './LocationInputs.vue'
import TimeIntervalSettings from './TimeIntervalSettings.vue'
import AdvancedSettings from './AdvancedSettings.vue'
import JourneyLegItem from './JourneyLegItem.vue'
import { analyzeRoutes } from '@/api/directions'
import type {
  AnalyzeRoutesResponse,
  SearchFormState,
  SavedLocation,
  CustomTimePair,
} from '@/types/directions'

const { t } = useI18n()

const emit = defineEmits<{
  results: [data: AnalyzeRoutesResponse]
  loading: [isLoading: boolean]
}>()

const isLoading = ref(false)
const errorMessage = ref<string | null>(null)

const form = reactive<SearchFormState>({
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
  legs: [],
})

const isMultiJourney = computed(() => form.legs.length > 0)

function addJourney() {
  if (!isMultiJourney.value) {
    // Transitioning from 2-location to multi-location
    form.legs.push({
      id: crypto.randomUUID(),
      address: form.destination,
      locationId: form.destinationLocationId,
      type: 'destination',
      tripMode: form.tripMode,
      startTime: form.startTime,
      endTime: form.endTime,
      customTimePairId: form.customTimePairId,
    })
  }
  // Add a new empty leg
  form.legs.push({
    id: crypto.randomUUID(),
    address: '',
    locationId: null,
    type: 'destination',
    tripMode: 'depart_at',
    startTime: '06:00',
    endTime: '10:00',
    customTimePairId: null,
  })
}

function removeLeg(index: number) {
  form.legs.splice(index, 1)
  if (form.legs.length === 1) {
    // Revert back to 2-location mode
    const lastLeg = form.legs[0]
    form.destination = lastLeg.address
    form.destinationLocationId = lastLeg.locationId
    form.tripMode = lastLeg.tripMode
    form.startTime = lastLeg.startTime
    form.endTime = lastLeg.endTime
    form.customTimePairId = lastLeg.customTimePairId
    form.legs = []
  }
}

/** Track selected saved entity IDs for preset referential integrity */
function handleSelectDepartureLocation(location: SavedLocation) {
  form.departureLocationId = location.id
}

function handleSelectDestinationLocation(location: SavedLocation) {
  form.destinationLocationId = location.id
}

function handleSelectTimePair(pair: CustomTimePair) {
  form.customTimePairId = pair.id
}

async function handleSubmit() {
  if (isMultiJourney.value) {
    // For now, if we are in multi-journey, we don't submit yet.
    // The analysis behavior will be implemented later.
    return
  }

  if (!form.origin || !form.destination) return

  isLoading.value = true
  errorMessage.value = null
  emit('loading', true)

  try {
    const data = await analyzeRoutes(form)
    emit('results', data)
  } catch (error: any) {
    console.error('Route analysis failed:', error)
    if (error.response?.data?.message) {
      errorMessage.value = Array.isArray(error.response.data.message) 
        ? error.response.data.message[0] 
        : error.response.data.message
    } else {
      errorMessage.value = t('search.errorDefault')
    }
  } finally {
    isLoading.value = false
    emit('loading', false)
  }
}

/** Auto-submit on specific field changes if locations are set */
watch(
  () => [form.tripMode, form.dayType, form.startTime, form.endTime],
  () => {
    if (form.origin && form.destination) {
      handleSubmit()
    }
  }
)

/** Clear error when origin or destination changes */
watch(
  () => [form.origin, form.destination],
  () => {
    errorMessage.value = null
  }
)

/** Expose form state for Save Preset feature */
defineExpose({ form })
</script>

<template>
  <div class="w-full">
    <form @submit.prevent="handleSubmit" class="flex flex-col gap-5">
      <!-- Location Inputs (or Base Location in multi-journey) -->
      <LocationInputs
        v-model:departure="form.origin"
        v-model:destination="form.destination"
        :isMultiJourney="isMultiJourney"
        @select-departure-location="handleSelectDepartureLocation"
        @select-destination-location="handleSelectDestinationLocation"
      />

      <!-- Multi-Journey Legs -->
      <template v-if="isMultiJourney">
        <JourneyLegItem
          v-for="(leg, index) in form.legs"
          :key="leg.id"
          :index="index + 1"
          v-model="form.legs[index]"
          @remove="removeLeg(index)"
        />
      </template>

      <!-- Time & Interval Settings (only in 2-location mode) -->
      <TimeIntervalSettings
        v-if="!isMultiJourney"
        v-model:start-time="form.startTime"
        v-model:end-time="form.endTime"
        v-model:trip-mode="form.tripMode"
        @select-time-pair="handleSelectTimePair"
      />

      <div class="flex">
        <button
          type="button"
          disabled
          class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground opacity-50 cursor-not-allowed transition-colors"
          title="Feature coming soon"
        >
          <div class="flex h-5 w-5 items-center justify-center rounded-full bg-muted">
            <Plus class="h-3.5 w-3.5" />
          </div>
          {{ t('search.addJourney') }}
        </button>
      </div>

      <!-- Advanced Settings -->
      <AdvancedSettings
        v-model:interval="form.interval"
        v-model:day-type="form.dayType"
        v-model:target-traffic-model="form.targetTrafficModel"
        v-model:include-optimistic="form.includeOptimistic"
        v-model:include-best-guess="form.includeBestGuess"
        v-model:include-pessimistic="form.includePessimistic"
        v-model:selected-traffic-model-duration="form.selectedTrafficModelDuration"
        v-model:alternative-routes-enabled="form.alternativeRoutesEnabled"
        v-model:selected-alternative-route-duration="form.selectedAlternativeRouteDuration"
      />

      <!-- Error Message -->
      <Alert v-if="errorMessage" variant="destructive" class="mt-[-10px]">
        <AlertCircle class="w-4 h-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {{ errorMessage }}
        </AlertDescription>
      </Alert>

      <!-- Submit Button -->
      <button
        id="analyze-button"
        type="submit"
        :disabled="!form.origin || !form.destination || isLoading"
        class="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
      >
        <Loader2 v-if="isLoading" class="h-4 w-4 animate-spin" />
        <Search v-else class="h-4 w-4" />
        {{ t('search.analyze') }}
      </button>
    </form>
  </div>
</template>
