/** Duration values for a single route under different traffic models */
export interface RouteDurations {
  optimisticSeconds?: number;
  bestGuessSeconds?: number;
  pessimisticSeconds?: number;
  optimisticText?: string;
  bestGuessText?: string;
  pessimisticText?: string;
}

/** A single route returned by the Directions API */
export interface RouteResult {
  summary: string;
  distanceMeters: number;
  distanceText: string;
  durations: RouteDurations;
  /** Google Maps URL for this route */
  mapsUrl: string;
}

/** Analysis results for one time slot */
export interface TimeSlotResult {
  /** Departure/arrival time in HH:mm format */
  time: string;
  /** Unix timestamp used for the API call */
  timestamp: number;
  /** The selected route (best match for user criteria) */
  selectedRoute: RouteResult;
  /** Alternative routes that weren't selected */
  alternativeRoutes: RouteResult[];
}

/** Full analysis response */
export interface AnalyzeRoutesResponse {
  origin: string;
  destination: string;
  /** Index of the optimal time slot in the results array */
  optimalSlotIndex: number;
  results: TimeSlotResult[];
}
