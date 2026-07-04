<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Save, X, Check } from 'lucide-vue-next'
import { createPreset } from '@/api/presets'
import type { SearchFormState } from '@/types/directions'

const { t } = useI18n()

const props = defineProps<{
  formState: SearchFormState
}>()

const isOpen = ref(false)
const presetName = ref('')
const isSaving = ref(false)
const showSuccess = ref(false)

function openDialog() {
  isOpen.value = true
  presetName.value = ''
}

function closeDialog() {
  isOpen.value = false
  presetName.value = ''
}

async function handleSave() {
  if (!presetName.value.trim()) return

  isSaving.value = true
  try {
    await createPreset({
      name: presetName.value.trim(),
      // Use FK references if a saved entity was selected, fallback to text
      departure_location_id: props.formState.departureLocationId,
      destination_location_id: props.formState.destinationLocationId,
      departure_text: props.formState.departureLocationId
        ? null
        : props.formState.origin || null,
      destination_text: props.formState.destinationLocationId
        ? null
        : props.formState.destination || null,
      custom_time_pair_id: props.formState.customTimePairId,
      start_time: props.formState.customTimePairId
        ? null
        : props.formState.startTime,
      end_time: props.formState.customTimePairId
        ? null
        : props.formState.endTime,
      interval: props.formState.interval,
      trip_mode: props.formState.tripMode,
      target_traffic_model: props.formState.targetTrafficModel,
      include_optimistic: props.formState.includeOptimistic,
      include_best_guess: props.formState.includeBestGuess,
      include_pessimistic: props.formState.includePessimistic,
      selected_traffic_model_duration:
        props.formState.selectedTrafficModelDuration,
      alternative_routes_enabled: props.formState.alternativeRoutesEnabled,
      selected_alternative_route_duration:
        props.formState.selectedAlternativeRouteDuration,
    })

    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
      closeDialog()
    }, 1500)
  } catch (error) {
    console.error('Failed to save preset:', error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <!-- Save Preset Trigger Button -->
  <button
    id="save-preset-button"
    class="flex h-9 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    @click="openDialog"
  >
    <Save class="h-3.5 w-3.5" />
    {{ t('presets.save') }}
  </button>

  <!-- Dialog overlay -->
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center"
    >
      <!-- Backdrop -->
      <div
        class="absolute inset-0 bg-black/50 backdrop-blur-sm"
        @click="closeDialog"
      />

      <!-- Dialog -->
      <div
        class="relative z-10 w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg"
      >
        <!-- Success state -->
        <div v-if="showSuccess" class="flex flex-col items-center gap-3 py-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Check class="h-6 w-6 text-primary" />
          </div>
          <p class="text-sm font-medium text-foreground">
            {{ t('presets.saveSuccess') }}
          </p>
        </div>

        <!-- Form state -->
        <template v-else>
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-foreground">
              {{ t('presets.save') }}
            </h3>
            <button
              class="rounded p-1 text-muted-foreground hover:text-foreground"
              @click="closeDialog"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <form @submit.prevent="handleSave">
            <label
              for="preset-name-input"
              class="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              {{ t('presets.name') }}
            </label>
            <input
              id="preset-name-input"
              v-model="presetName"
              type="text"
              :placeholder="t('presets.namePlaceholder')"
              class="mb-4 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              autofocus
            />

            <div class="flex gap-2">
              <button
                type="button"
                class="flex-1 rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                @click="closeDialog"
              >
                {{ t('common.cancel') }}
              </button>
              <button
                type="submit"
                :disabled="!presetName.trim() || isSaving"
                class="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
              >
                <Save class="h-3.5 w-3.5" />
                {{ t('common.save') }}
              </button>
            </div>
          </form>
        </template>
      </div>
    </div>
  </Teleport>
</template>
