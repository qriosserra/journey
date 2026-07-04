<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Save, X } from 'lucide-vue-next'
import { createTimePair, updateTimePair, deleteTimePair } from '@/api/timePairs'
import type { CustomTimePair } from '@/types/directions'

const { t } = useI18n()

const props = defineProps<{
  startTime: string
  endTime: string
  editingPair?: CustomTimePair | null
}>()

const emit = defineEmits<{
  saved: []
  close: []
  updateLocal: [pair: CustomTimePair]
  deleteLocal: [id: number]
}>()

const isSaving = ref(false)
const showSuccess = ref(false)
const timePairName = ref(props.editingPair?.label || '')
const localStartTime = ref(props.editingPair?.start_time || props.startTime)
const localEndTime = ref(props.editingPair?.end_time || props.endTime)

async function handleSave() {
  if (!timePairName.value.trim()) return

  isSaving.value = true
  try {
    if (props.editingPair) {
      if (props.editingPair.id < 0) {
        emit('updateLocal', {
          id: props.editingPair.id,
          label: timePairName.value.trim() || props.editingPair.label, // use new label or keep original
          start_time: localStartTime.value,
          end_time: localEndTime.value
        })
      } else {
        await updateTimePair(props.editingPair.id, {
          label: timePairName.value.trim(),
          start_time: localStartTime.value,
          end_time: localEndTime.value,
        })
      }
    } else {
      await createTimePair({
        label: timePairName.value.trim(),
        start_time: localStartTime.value,
        end_time: localEndTime.value,
      })
    }
    
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
      emit('saved')
      emit('close')
    }, 1500)
  } catch (error) {
    console.error('Failed to save time pair:', error)
  } finally {
    isSaving.value = false
  }
}

async function handleDelete() {
  if (!props.editingPair) return
  try {
    if (props.editingPair.id < 0) {
      emit('deleteLocal', props.editingPair.id)
    } else {
      await deleteTimePair(props.editingPair.id)
    }
    emit('saved')
    emit('close')
  } catch (error) {
    console.error('Failed to delete time pair:', error)
  }
}
</script>

<template>
  <!-- Dialog overlay -->
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center">
      <!-- Backdrop -->
      <div
        class="absolute inset-0 bg-black/50 backdrop-blur-sm"
        @click="$emit('close')"
      />

      <!-- Dialog content -->
      <div
        class="relative z-50 w-full max-w-sm rounded-lg border border-border bg-background p-6 shadow-lg sm:max-w-[425px]"
        @click.stop
      >
        <button
          class="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          @click="$emit('close')"
        >
          <X class="h-4 w-4" />
          <span class="sr-only">Close</span>
        </button>

        <div class="flex flex-col space-y-1.5 text-center sm:text-left mb-4">
          <h2 class="text-lg font-semibold leading-none tracking-tight">
            {{ props.editingPair ? t('common.edit') : t('search.saveTimePair') }}
          </h2>
        </div>

        <div class="grid gap-4 py-4 pt-0">
          <div class="flex gap-4">
            <div class="grid gap-2 flex-1">
              <label for="local-start-time" class="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {{ t('search.startTime') }}
              </label>
              <input
                id="local-start-time"
                v-model="localStartTime"
                type="time"
                class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div class="grid gap-2 flex-1">
              <label for="local-end-time" class="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {{ t('search.endTime') }}
              </label>
              <input
                id="local-end-time"
                v-model="localEndTime"
                type="time"
                class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>
          <div class="grid gap-2">
            <label for="time-pair-name" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              {{ t('search.timePairName') }}
            </label>
            <input
              id="time-pair-name"
              v-model="timePairName"
              class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :placeholder="t('search.timePairName')"
              @keyup.enter="handleSave"
            />
          </div>
        </div>

        <div class="flex items-center justify-between mt-2">
          <button
            v-if="props.editingPair"
            class="rounded-md px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
            @click="handleDelete"
          >
            {{ t('common.delete') }}
          </button>
          <div v-else></div>
          <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
            <button
              type="button"
              class="mt-2 sm:mt-0 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
              @click="$emit('close')"
            >
              Cancel
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2"
              :disabled="!timePairName.trim() || isSaving || showSuccess"
              @click="handleSave"
            >
            <template v-if="showSuccess">
              <Check class="h-4 w-4" />
              Saved
            </template>
            <template v-else-if="isSaving">
              Saving...
            </template>
            <template v-else>
              <Save class="h-4 w-4" />
              Save
            </template>
          </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
