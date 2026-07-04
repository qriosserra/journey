import apiClient from './client'
import type { FormPreset } from '@/types/directions'

export function fetchPresets(): Promise<FormPreset[]> {
  return apiClient.get('/presets').then((r) => r.data)
}

export function createPreset(data: any): Promise<FormPreset> {
  return apiClient.post('/presets', data).then((r) => r.data)
}

export function updatePreset(id: number, data: any): Promise<FormPreset> {
  return apiClient.put(`/presets/${id}`, data).then((r) => r.data)
}

export function deletePreset(id: number): Promise<void> {
  return apiClient.delete(`/presets/${id}`)
}
