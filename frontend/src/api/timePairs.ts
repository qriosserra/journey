import apiClient from './client'
import type { CustomTimePair } from '@/types/directions'

export function fetchTimePairs(): Promise<CustomTimePair[]> {
  return apiClient.get('/time-pairs').then((r) => r.data)
}

export function createTimePair(
  data: Omit<CustomTimePair, 'id'>,
): Promise<CustomTimePair> {
  return apiClient.post('/time-pairs', data).then((r) => r.data)
}

export function updateTimePair(
  id: number,
  data: Partial<Omit<CustomTimePair, 'id'>>,
): Promise<CustomTimePair> {
  return apiClient.put(`/time-pairs/${id}`, data).then((r) => r.data)
}

export function deleteTimePair(id: number): Promise<void> {
  return apiClient.delete(`/time-pairs/${id}`)
}

export function reorderTimePairs(
  timePairIds: number[],
): Promise<CustomTimePair[]> {
  return apiClient
    .put('/time-pairs/reorder', { timePairIds })
    .then((r) => r.data)
}
