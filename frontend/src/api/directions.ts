import apiClient from './client'
import type { SearchFormState, AnalyzeRoutesResponse } from '@/types/directions'

export function analyzeRoutes(
  formState: SearchFormState,
): Promise<AnalyzeRoutesResponse> {
  return apiClient
    .post('/directions/analyze', {
      origin: formState.origin,
      destination: formState.destination,
      startTime: formState.startTime,
      endTime: formState.endTime,
      interval: formState.interval,
      dayType: formState.dayType,
      tripMode: formState.tripMode,
      targetTrafficModel: formState.targetTrafficModel,
      includeOptimistic: formState.includeOptimistic,
      includeBestGuess: formState.includeBestGuess,
      includePessimistic: formState.includePessimistic,
      selectedTrafficModelDuration: formState.selectedTrafficModelDuration,
      alternativeRoutesEnabled: formState.alternativeRoutesEnabled,
      selectedAlternativeRouteDuration:
        formState.selectedAlternativeRouteDuration,
    })
    .then((r) => r.data)
}

export function validateLocation(address: string): Promise<boolean> {
  return apiClient
    .get(`/directions/validate?address=${encodeURIComponent(address)}`)
    .then((r) => r.data.valid)
}

export function fetchAutocomplete(input: string): Promise<{ placeId: string; description: string }[]> {
  if (!input) return Promise.resolve([])
  return apiClient
    .get(`/directions/autocomplete?input=${encodeURIComponent(input)}`)
    .then((r) => r.data)
}
