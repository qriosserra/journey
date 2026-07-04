<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronDown, Settings2, Info } from 'lucide-vue-next'
import Switch from '@/components/ui/Switch.vue'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const { t } = useI18n()

const interval = defineModel<number>('interval', { default: 15 })
const dayType = defineModel<string>('dayType', { default: 'weekdays' })

const targetTrafficModel = defineModel<string>('targetTrafficModel', {
  default: 'pessimistic',
})
const includeOptimistic = defineModel<boolean>('includeOptimistic', { default: true })
const includeBestGuess = defineModel<boolean>('includeBestGuess', { default: true })
const includePessimistic = defineModel<boolean>('includePessimistic', { default: true })

const selectedTrafficModelDuration = defineModel<string>(
  'selectedTrafficModelDuration',
  { default: 'longest' },
)
const alternativeRoutesEnabled = defineModel<boolean>(
  'alternativeRoutesEnabled',
  { default: true },
)
const selectedAlternativeRouteDuration = defineModel<string>(
  'selectedAlternativeRouteDuration',
  { default: 'shortest' },
)

const isExpanded = ref(false)

const trafficModelOptions = ['optimistic', 'best_guess', 'pessimistic']
const durationOptions = ['shortest', 'longest']

watch(targetTrafficModel, (newModel) => {
  if (newModel === 'optimistic') includeOptimistic.value = true
  else if (newModel === 'best_guess') includeBestGuess.value = true
  else if (newModel === 'pessimistic') includePessimistic.value = true
}, { immediate: true })

function toggleTrafficModel(model: 'optimistic' | 'best_guess' | 'pessimistic') {
  if (model === targetTrafficModel.value) return // Locked to enabled

  if (model === 'optimistic') {
    includeOptimistic.value = !includeOptimistic.value
  } else if (model === 'best_guess') {
    includeBestGuess.value = !includeBestGuess.value
  } else if (model === 'pessimistic') {
    includePessimistic.value = !includePessimistic.value
  }
}

</script>

<template>
  <div class="rounded-lg border border-border">
    <!-- Toggle header -->
    <button
      id="advanced-settings-toggle"
      type="button"
      class="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-accent/50"
      @click="isExpanded = !isExpanded"
    >
      <div class="flex items-center gap-2">
        <Settings2 class="h-4 w-4 text-muted-foreground" />
        <span class="text-sm font-medium text-foreground">
          {{ t('advanced.title') }}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <ChevronDown
          class="h-4 w-4 text-muted-foreground transition-transform duration-200"
          :class="{ 'rotate-180': isExpanded }"
        />
      </div>
    </button>

    <!-- Expandable content -->
    <div
      class="grid transition-all duration-300 ease-in-out"
      :class="isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
    >
      <div class="overflow-hidden">
        <div class="border-t border-border px-4 py-4">
      <div class="flex flex-col gap-4">
        <!-- Interval & Day Type -->
        <div class="grid grid-cols-2 gap-4 pb-2">
          <!-- Interval -->
          <div class="flex items-center gap-2 h-10">
            <label for="interval-input" class="text-xs font-medium text-muted-foreground whitespace-nowrap">
              {{ t('search.interval') }}
            </label>
            <div class="flex items-center gap-1 h-10">
              <input
                id="interval-input"
                v-model.number="interval"
                type="number"
                min="1"
                max="120"
                class="h-10 w-16 rounded-md border border-input bg-background px-2 text-center text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <span class="text-xs text-muted-foreground">{{ t('search.intervalUnit') }}</span>
            </div>
          </div>

          <!-- Day Type -->
          <div class="flex items-center h-10">
            <Select v-model="dayType">
              <SelectTrigger id="day-type-select" class="!h-10 w-full bg-background text-xs">
                <SelectValue :placeholder="t('search.weekdays')" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="weekdays" class="text-xs">{{ t('search.weekdays') }}</SelectItem>
                  <SelectItem value="weekend" class="text-xs">{{ t('search.weekend') }}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Active Traffic Models -->
        <div>
          <label class="mb-2 block text-xs font-medium text-muted-foreground">
            {{ t('advanced.activeTrafficModels') }}
          </label>
          <div class="flex flex-wrap items-center gap-4">
            <div class="flex items-center gap-2">
              <Switch
                :checked="includeOptimistic"
                :disabled="targetTrafficModel === 'optimistic'"
                @update:checked="toggleTrafficModel('optimistic')"
              />
              <span
                class="text-sm select-none"
                :class="targetTrafficModel === 'optimistic' ? 'text-muted-foreground cursor-default opacity-50' : 'text-foreground cursor-pointer'"
                @click="toggleTrafficModel('optimistic')"
              >
                {{ t('advanced.trafficModels.optimistic') }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <Switch
                :checked="includeBestGuess"
                :disabled="targetTrafficModel === 'best_guess'"
                @update:checked="toggleTrafficModel('best_guess')"
              />
              <span
                class="text-sm select-none"
                :class="targetTrafficModel === 'best_guess' ? 'text-muted-foreground cursor-default opacity-50' : 'text-foreground cursor-pointer'"
                @click="toggleTrafficModel('best_guess')"
              >
                {{ t('advanced.trafficModels.best_guess') }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <Switch
                :checked="includePessimistic"
                :disabled="targetTrafficModel === 'pessimistic'"
                @update:checked="toggleTrafficModel('pessimistic')"
              />
              <span
                class="text-sm select-none"
                :class="targetTrafficModel === 'pessimistic' ? 'text-muted-foreground cursor-default opacity-50' : 'text-foreground cursor-pointer'"
                @click="toggleTrafficModel('pessimistic')"
              >
                {{ t('advanced.trafficModels.pessimistic') }}
              </span>
            </div>
          </div>
        </div>

        <!-- Target Traffic Model -->
        <!-- Traffic Model & Duration Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Target Traffic Model -->
          <div>
          <label
            for="target-traffic-model"
            class="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            {{ t('advanced.targetTrafficModel') }}
          </label>
          <Select v-model="targetTrafficModel">
            <SelectTrigger id="target-traffic-model" class="!h-10 w-full">
              <SelectValue :placeholder="t('advanced.targetTrafficModel')" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem
                  v-for="option in trafficModelOptions"
                  :key="option"
                  :value="option"
                >
                  {{ t(`advanced.trafficModels.${option}`) }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

          <!-- Selected Traffic Model Duration -->
          <div class="group relative">
            <label
              for="selected-duration"
              class="mb-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground"
            >
              {{ t('advanced.selectedDuration') }}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Info class="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p class="max-w-[200px] text-center">{{ t('advanced.selectedDurationTooltip') }}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </label>
          <Select v-model="selectedTrafficModelDuration">
            <SelectTrigger id="selected-duration" class="!h-10 w-full">
              <SelectValue :placeholder="t('advanced.selectedDuration')" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem
                  v-for="option in durationOptions"
                  :key="option"
                  :value="option"
                >
                  {{ t(`advanced.durations.${option}`) }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        </div>

        <!-- Alternative Routes Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Alternative Routes Toggle -->
          <div>
            <label
              class="mb-1.5 block text-xs font-medium text-muted-foreground cursor-pointer select-none"
              @click="alternativeRoutesEnabled = !alternativeRoutesEnabled"
            >
              {{ t('advanced.alternativeRoutes') }}
            </label>
            <div class="flex h-10 items-center">
              <Switch
                id="alt-routes-toggle"
                v-model:checked="alternativeRoutesEnabled"
              />
            </div>
          </div>

          <!-- Alternative Route Duration -->
          <div class="group relative transition-opacity" :class="{ 'opacity-50 pointer-events-none': !alternativeRoutesEnabled }">
            <label
              for="alt-route-duration"
              class="mb-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground"
            >
              {{ t('advanced.alternativeRouteDuration') }}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Info class="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p class="max-w-[200px] text-center">{{ t('advanced.alternativeRouteDurationTooltip') }}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </label>
            <Select v-model="selectedAlternativeRouteDuration" :disabled="!alternativeRoutesEnabled">
              <SelectTrigger id="alt-route-duration" class="!h-10 w-full">
                <SelectValue :placeholder="t('advanced.alternativeRouteDuration')" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem
                    v-for="option in durationOptions"
                    :key="option"
                    :value="option"
                  >
                    {{ t(`advanced.durations.${option}`) }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  </div>
</template>
