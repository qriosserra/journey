/** Duration values for a single route under different traffic models */
export interface RouteDurations {
  optimisticSeconds?: number
  bestGuessSeconds?: number
  pessimisticSeconds?: number
  optimisticText?: string
  bestGuessText?: string
  pessimisticText?: string
}

/** A single route returned by the Directions API */
export interface RouteResult {
  summary: string
  distanceMeters: number
  distanceText: string
  durations: RouteDurations
  mapsUrl: string
}

/** Analysis results for one time slot */
export interface TimeSlotResult {
  time: string
  timestamp: number
  selectedRoute: RouteResult
  alternativeRoutes: RouteResult[]
}

/** Full analysis response */
export interface AnalyzeRoutesResponse {
  origin: string
  destination: string
  optimalSlotIndex: number
  results: TimeSlotResult[]
}

/** Saved location entity */
export interface SavedLocation {
  id: number
  label: string
  address: string
  latitude: number
  longitude: number
}

/** Custom time pair entity */
export interface CustomTimePair {
  id: number
  label: string
  start_time: string
  end_time: string
}

/** Form preset entity (with resolved relations) */
export interface FormPreset {
  id: number
  name: string
  departure_location_id: number | null
  departure_location: SavedLocation | null
  destination_location_id: number | null
  destination_location: SavedLocation | null
  departure_text: string | null
  destination_text: string | null
  custom_time_pair_id: number | null
  custom_time_pair: CustomTimePair | null
  start_time: string | null
  end_time: string | null
  interval: number
  trip_mode: string
  target_traffic_model: string
  include_optimistic: boolean
  include_best_guess: boolean
  include_pessimistic: boolean
  selected_traffic_model_duration: string
  alternative_routes_enabled: boolean
  selected_alternative_route_duration: string
}

/** Journey leg for multi-journey searches */
export interface JourneyLeg {
  id: string
  address: string
  locationId: number | null
  type: 'departure' | 'destination'
  tripMode: 'depart_at' | 'arrive_by'
  startTime: string
  endTime: string
  customTimePairId: number | null
}

/** Search form state (used for submissions and presets) */
export interface SearchFormState {
  origin: string
  destination: string
  startTime: string
  endTime: string
  interval: number
  dayType: 'weekdays' | 'weekend'
  tripMode: 'depart_at' | 'arrive_by'
  targetTrafficModel: 'optimistic' | 'best_guess' | 'pessimistic'
  includeOptimistic: boolean
  includeBestGuess: boolean
  includePessimistic: boolean
  selectedTrafficModelDuration: 'shortest' | 'longest'
  alternativeRoutesEnabled: boolean
  selectedAlternativeRouteDuration: 'shortest' | 'longest'
  /** References to saved entities (for preset saving) */
  departureLocationId: number | null
  destinationLocationId: number | null
  customTimePairId: number | null
  /** Multi-journey legs */
  legs: JourneyLeg[]
}
