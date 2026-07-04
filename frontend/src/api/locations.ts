import apiClient from './client'
import type { SavedLocation } from '@/types/directions'

export function fetchLocations(): Promise<SavedLocation[]> {
  return apiClient.get('/locations').then((r) => r.data)
}

export function createLocation(
  data: Omit<SavedLocation, 'id'>,
): Promise<SavedLocation> {
  return apiClient.post('/locations', data).then((r) => r.data)
}

export function updateLocation(
  id: number,
  data: Partial<Omit<SavedLocation, 'id'>>,
): Promise<SavedLocation> {
  return apiClient.put(`/locations/${id}`, data).then((r) => r.data)
}

export function deleteLocation(id: number): Promise<void> {
  return apiClient.delete(`/locations/${id}`)
}

export function reorderLocations(locationIds: number[]): Promise<SavedLocation[]> {
  return apiClient.put('/locations/reorder', { locationIds }).then((r) => r.data)
}
