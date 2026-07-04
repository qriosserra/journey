import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import {
  AnalyzeRoutesDto,
  TrafficModel,
  TripMode,
  DurationSelection,
} from './dto/analyze-routes.dto';
import {
  AnalyzeRoutesResponse,
  RouteResult,
  RouteDurations,
  TimeSlotResult,
} from './dto/analyze-routes-response.dto';

/** Maximum concurrent API requests to avoid rate limiting */
const MAX_CONCURRENT_REQUESTS = 5;

/** Delay between request batches in milliseconds */
const BATCH_DELAY_MS = 200;

/** Maps our TrafficModel enum to Google Directions API traffic_model param */
const TRAFFIC_MODEL_MAP: Record<TrafficModel, string> = {
  [TrafficModel.OPTIMISTIC]: 'optimistic',
  [TrafficModel.BEST_GUESS]: 'best_guess',
  [TrafficModel.PESSIMISTIC]: 'pessimistic',
};

@Injectable()
export class DirectionsService {
  private readonly logger = new Logger(DirectionsService.name);

  /** Analyze routes across all time slots in the given range */
  async analyzeRoutes(dto: AnalyzeRoutesDto): Promise<AnalyzeRoutesResponse> {
    const timestamps = this.generateTimeSlots(
      dto.startTime,
      dto.endTime,
      dto.interval,
      dto.date,
      dto.dayType as 'weekdays' | 'weekend',
    );

    const results = await this.fetchAllSlots(timestamps, dto);
    const optimalSlotIndex = this.findOptimalSlotIndex(
      results,
      dto.targetTrafficModel,
      dto.selectedTrafficModelDuration,
    );

    return {
      origin: dto.origin,
      destination: dto.destination,
      optimalSlotIndex,
      results,
    };
  }

  /** Validate if an address exists via Google Geocoding API */
  async validateLocation(address: string): Promise<{ valid: boolean }> {
    if (!address || address.trim() === '') {
      return { valid: false };
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      return { valid: true }; // Assume valid if no real API key for testing
    }

    try {
      const params = new URLSearchParams({
        address,
        key: apiKey,
      });
      const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params}`);
      const data = await response.json();
      
      return { valid: data.status === 'OK' && data.results && data.results.length > 0 };
    } catch (error) {
      this.logger.error(`Error validating location: ${error}`);
      return { valid: false };
    }
  }

  /** Fetch autocomplete predictions for a location input via Google Places API */
  async autocompleteLocation(input: string): Promise<{ placeId: string; description: string }[]> {
    if (!input || input.trim() === '') {
      return [];
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      // Return mock data for testing
      return [
        { placeId: 'mock_1', description: `${input} Station` },
        { placeId: 'mock_2', description: `${input} Airport` },
        { placeId: 'mock_3', description: `${input} City Center` },
      ];
    }

    try {
      const params = new URLSearchParams({
        input,
        key: apiKey,
      });
      const response = await fetch(`https://maps.googleapis.com/maps/api/place/autocomplete/json?${params}`);
      const data = await response.json();

      if (data.status === 'OK' && data.predictions) {
        return data.predictions.map((p: any) => ({
          placeId: p.place_id,
          description: p.description,
        }));
      } else {
        this.logger.warn(`Google Places API returned ${data.status}: ${data.error_message || ''}. Using mock predictions.`);
        return [
          { placeId: `mock_1_${input}`, description: `${input} Station` },
          { placeId: `mock_2_${input}`, description: `${input} Airport` },
          { placeId: `mock_3_${input}`, description: `${input} City Center` },
        ];
      }
    } catch (error) {
      this.logger.error(`Error fetching autocomplete predictions: ${error}`);
      return [
        { placeId: `mock_1_${input}`, description: `${input} Station` },
        { placeId: `mock_2_${input}`, description: `${input} Airport` },
        { placeId: `mock_3_${input}`, description: `${input} City Center` },
      ];
    }
  }

  /** Generate unix timestamps for each time slot from start to end by interval */
  private generateTimeSlots(
    startTime: string,
    endTime: string,
    intervalMinutes: number,
    dateStr?: string,
    dayType: 'weekdays' | 'weekend' = 'weekdays',
  ): number[] {
    const date = dateStr ? new Date(dateStr) : new Date();
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startDate = new Date(date);
    startDate.setHours(startHour, startMin, 0, 0);

    // Google Maps API rejects departure_time in the past.
    // If no explicit date was provided and the generated start date is in the past,
    // move the search window to tomorrow.
    if (!dateStr && startDate < new Date()) {
      startDate.setDate(startDate.getDate() + 1);
      date.setDate(date.getDate() + 1);
    }

    // Apply dayType shift
    if (dayType === 'weekdays') {
      if (startDate.getDay() === 0) { // Sunday -> Monday
        startDate.setDate(startDate.getDate() + 1);
        date.setDate(date.getDate() + 1);
      } else if (startDate.getDay() === 6) { // Saturday -> Monday
        startDate.setDate(startDate.getDate() + 2);
        date.setDate(date.getDate() + 2);
      }
    } else if (dayType === 'weekend') {
      if (startDate.getDay() >= 1 && startDate.getDay() <= 5) {
        // Shift to Saturday
        const daysToSaturday = 6 - startDate.getDay();
        startDate.setDate(startDate.getDate() + daysToSaturday);
        date.setDate(date.getDate() + daysToSaturday);
      }
    }

    const endDate = new Date(date);
    endDate.setHours(endHour, endMin, 0, 0);

    // If end is before start, assume next day
    if (endDate <= startDate) {
      endDate.setDate(endDate.getDate() + 1);
    }

    const timestamps: number[] = [];
    const current = new Date(startDate);
    while (current <= endDate) {
      timestamps.push(Math.floor(current.getTime() / 1000));
      current.setMinutes(current.getMinutes() + intervalMinutes);
    }

    return timestamps;
  }

  /** Fetch directions for all time slots with batching to respect rate limits */
  private async fetchAllSlots(
    timestamps: number[],
    dto: AnalyzeRoutesDto,
  ): Promise<TimeSlotResult[]> {
    const results: TimeSlotResult[] = [];

    // Process in batches to avoid rate limiting
    for (let i = 0; i < timestamps.length; i += MAX_CONCURRENT_REQUESTS) {
      const batch = timestamps.slice(i, i + MAX_CONCURRENT_REQUESTS);
      const batchResults = await Promise.all(
        batch.map((timestamp) => this.fetchSingleSlot(timestamp, dto)),
      );
      results.push(...batchResults);

      // Delay between batches (skip delay after last batch)
      if (i + MAX_CONCURRENT_REQUESTS < timestamps.length) {
        await this.delay(BATCH_DELAY_MS);
      }
    }

    return results;
  }

  private async fetchTrafficModels(
    departureTime: number,
    dto: AnalyzeRoutesDto,
    apiKey: string,
  ) {
    const createParams = (model: string) => new URLSearchParams({
      origin: dto.origin,
      destination: dto.destination,
      key: apiKey,
      departure_time: String(departureTime),
      traffic_model: model,
      alternatives: String(dto.alternativeRoutesEnabled),
    });

    const requests = [];
    
    if (dto.includeBestGuess) {
      requests.push(fetch(`https://maps.googleapis.com/maps/api/directions/json?${createParams('best_guess')}`).then(r => r.json()));
    } else {
      requests.push(Promise.resolve(null));
    }

    if (dto.includeOptimistic) {
      requests.push(fetch(`https://maps.googleapis.com/maps/api/directions/json?${createParams('optimistic')}`).then(r => r.json()));
    } else {
      requests.push(Promise.resolve(null));
    }

    if (dto.includePessimistic) {
      requests.push(fetch(`https://maps.googleapis.com/maps/api/directions/json?${createParams('pessimistic')}`).then(r => r.json()));
    } else {
      requests.push(Promise.resolve(null));
    }

    return Promise.all(requests);
  }

  /** Fetch directions from Google API for a single time slot */
  private async fetchSingleSlot(
    timestamp: number,
    dto: AnalyzeRoutesDto,
  ): Promise<TimeSlotResult> {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      this.logger.warn('No valid Google Maps API key configured, returning mock data');
      return this.generateMockSlotResult(timestamp, dto);
    }

    try {
      if (dto.tripMode === TripMode.ARRIVE_BY) {
        // Step 1: Query arrival_time to get the static base duration
        const arrivalParams = new URLSearchParams({
          origin: dto.origin,
          destination: dto.destination,
          key: apiKey,
          arrival_time: String(timestamp),
          alternatives: String(dto.alternativeRoutesEnabled),
        });

        const arrivalResponse = await fetch(`https://maps.googleapis.com/maps/api/directions/json?${arrivalParams}`);
        const arrivalData = await arrivalResponse.json();

        if (arrivalData.status !== 'OK' || !arrivalData.routes?.length) {
          this.logger.error(`Google API arrival error: ${arrivalData.status} - ${arrivalData.error_message}`);
          if (arrivalData.status === 'NOT_FOUND' || arrivalData.status === 'ZERO_RESULTS') {
            throw new BadRequestException('The provided locations could not be found.');
          }
          return this.generateMockSlotResult(timestamp, dto);
        }

        // Estimate departure time by subtracting the base duration of the fastest route
        const baseDurationSeconds = arrivalData.routes[0].legs[0].duration.value;
        const estimatedDeparture = timestamp - baseDurationSeconds;

        // Step 2: Query departure_time for all 3 traffic models concurrently
        const [bgData, optData, pessData] = await this.fetchTrafficModels(estimatedDeparture, dto, apiKey);
        const primaryData = bgData || optData || pessData;

        if (!primaryData || primaryData.status !== 'OK') {
          this.logger.error(`Google API departure error: ${primaryData?.status} - ${primaryData?.error_message}`);
          if (primaryData?.status === 'NOT_FOUND' || primaryData?.status === 'ZERO_RESULTS') {
            throw new BadRequestException('The provided locations could not be found.');
          }
          return this.generateMockSlotResult(timestamp, dto);
        }

        // Google Maps often drops alternative routes when traffic_model is applied.
        // Since we already fetched the static routes in arrivalData, we can restore them!
        if (dto.alternativeRoutesEnabled && primaryData.routes && arrivalData.routes) {
          const depSummaries = new Set(primaryData.routes.map((r: any) => r.summary));
          for (const arrRoute of arrivalData.routes) {
            if (!depSummaries.has(arrRoute.summary)) {
              primaryData.routes.push(arrRoute);
            }
          }
        }

        // Pass the original target timestamp to parseApiResponse so the UI still displays the requested arrival time
        return this.parseApiResponse(bgData, optData, pessData, timestamp, dto);
      } else {
        // Standard DEPART_AT query for all 3 traffic models concurrently
        const [bgData, optData, pessData] = await this.fetchTrafficModels(timestamp, dto, apiKey);
        const primaryData = bgData || optData || pessData;

        if (!primaryData || primaryData.status !== 'OK') {
          this.logger.error(`Google Directions API error: ${primaryData?.status} - ${primaryData?.error_message}`);
          if (primaryData?.status === 'NOT_FOUND' || primaryData?.status === 'ZERO_RESULTS') {
            throw new BadRequestException('The provided locations could not be found.');
          }
          return this.generateMockSlotResult(timestamp, dto);
        }

        return this.parseApiResponse(bgData, optData, pessData, timestamp, dto);
      }
    } catch (error) {
      this.logger.error(`Failed to fetch directions: ${error}`);
      if (error instanceof BadRequestException) {
        throw error;
      }
      return this.generateMockSlotResult(timestamp, dto);
    }
  }

  /** Parse raw Google Directions API response into our typed result */
  private parseApiResponse(
    bgData: any,
    optData: any,
    pessData: any,
    timestamp: number,
    dto: AnalyzeRoutesDto,
  ): TimeSlotResult {
    const primaryData = bgData || optData || pessData;
    if (!primaryData || !primaryData.routes) {
      return this.generateMockSlotResult(timestamp, dto);
    }

    const routes: RouteResult[] = primaryData.routes.map((route: any, index: number) => {
      const leg = route.legs[0];
      const durations = this.extractDurations(route.summary, leg, bgData, optData, pessData);
      const mapsUrl = this.buildGoogleMapsUrl(dto.origin, dto.destination, timestamp, dto.tripMode, index);

      return {
        summary: route.summary,
        distanceMeters: leg.distance.value,
        distanceText: leg.distance.text,
        durations,
        mapsUrl,
      };
    });

    // Select the best route based on user criteria
    const selectedIndex = this.selectRouteIndex(
      routes,
      dto.targetTrafficModel,
      dto.selectedAlternativeRouteDuration,
    );

    const selectedRoute = routes[selectedIndex];
    const alternativeRoutes = routes.filter((_, i) => i !== selectedIndex);

    const time = new Date(timestamp * 1000);
    const timeStr = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`;

    return {
      time: timeStr,
      timestamp,
      selectedRoute,
      alternativeRoutes,
    };
  }

  /** Extract exact duration values from the 3 traffic models */
  private extractDurations(
    routeSummary: string,
    leg: any,
    bgData: any,
    optData: any,
    pessData: any,
  ): RouteDurations {
    const bgRoute = bgData?.routes?.find((r: any) => r.summary === routeSummary);
    const bgLeg = bgRoute?.legs?.[0] || leg; // Fallback to provided leg if it's the primary
    const bestGuessSeconds = bgData ? (bgLeg?.duration_in_traffic?.value ?? bgLeg?.duration?.value) : undefined;

    const optRoute = optData?.routes?.find((r: any) => r.summary === routeSummary);
    const optLeg = optRoute?.legs?.[0] || leg;
    const optimisticSeconds = optData ? (optLeg?.duration_in_traffic?.value ?? optLeg?.duration?.value) : undefined;

    const pessRoute = pessData?.routes?.find((r: any) => r.summary === routeSummary);
    const pessLeg = pessRoute?.legs?.[0] || leg;
    const pessimisticSeconds = pessData ? (pessLeg?.duration_in_traffic?.value ?? pessLeg?.duration?.value) : undefined;

    return {
      optimisticSeconds,
      bestGuessSeconds,
      pessimisticSeconds,
      optimisticText: optimisticSeconds !== undefined ? this.formatDuration(optimisticSeconds) : undefined,
      bestGuessText: bestGuessSeconds !== undefined ? this.formatDuration(bestGuessSeconds) : undefined,
      pessimisticText: pessimisticSeconds !== undefined ? this.formatDuration(pessimisticSeconds) : undefined,
    };
  }

  /** Select the route index matching the user's alternative route duration preference */
  private selectRouteIndex(
    routes: RouteResult[],
    trafficModel: TrafficModel,
    durationSelection: DurationSelection,
  ): number {
    if (routes.length <= 1) return 0;

    const getDuration = (route: RouteResult): number => {
      switch (trafficModel) {
        case TrafficModel.OPTIMISTIC:
          return route.durations.optimisticSeconds ?? route.durations.bestGuessSeconds ?? route.durations.pessimisticSeconds ?? 0;
        case TrafficModel.BEST_GUESS:
          return route.durations.bestGuessSeconds ?? route.durations.optimisticSeconds ?? route.durations.pessimisticSeconds ?? 0;
        case TrafficModel.PESSIMISTIC:
          return route.durations.pessimisticSeconds ?? route.durations.bestGuessSeconds ?? route.durations.optimisticSeconds ?? 0;
      }
    };

    let bestIndex = 0;
    let bestValue = getDuration(routes[0]);

    for (let i = 1; i < routes.length; i++) {
      const value = getDuration(routes[i]);
      const isBetter =
        durationSelection === DurationSelection.SHORTEST
          ? value < bestValue
          : value > bestValue;
      if (isBetter) {
        bestIndex = i;
        bestValue = value;
      }
    }

    return bestIndex;
  }

  /** Find the optimal time slot index based on traffic model and duration selection */
  private findOptimalSlotIndex(
    results: TimeSlotResult[],
    trafficModel: TrafficModel,
    durationSelection: DurationSelection,
  ): number {
    if (results.length === 0) return 0;

    const getDuration = (result: TimeSlotResult): number => {
      switch (trafficModel) {
        case TrafficModel.OPTIMISTIC:
          return result.selectedRoute.durations.optimisticSeconds ?? result.selectedRoute.durations.bestGuessSeconds ?? result.selectedRoute.durations.pessimisticSeconds ?? 0;
        case TrafficModel.BEST_GUESS:
          return result.selectedRoute.durations.bestGuessSeconds ?? result.selectedRoute.durations.optimisticSeconds ?? result.selectedRoute.durations.pessimisticSeconds ?? 0;
        case TrafficModel.PESSIMISTIC:
          return result.selectedRoute.durations.pessimisticSeconds ?? result.selectedRoute.durations.bestGuessSeconds ?? result.selectedRoute.durations.optimisticSeconds ?? 0;
      }
    };

    let bestIndex = 0;
    let bestValue = getDuration(results[0]);

    for (let i = 1; i < results.length; i++) {
      const value = getDuration(results[i]);
      // Optimal = shortest duration for the selected traffic model
      if (value < bestValue) {
        bestIndex = i;
        bestValue = value;
      }
    }

    return bestIndex;
  }

  /** Build a Google Maps URL for a route */
  private buildGoogleMapsUrl(
    origin: string,
    destination: string,
    timestamp: number,
    tripMode: TripMode,
    routeIndex: number
  ): string {
    const timeType = tripMode === TripMode.ARRIVE_BY ? 1 : 0;
    
    // Google Maps data parameter expects the UTC time to match the desired local time
    const date = new Date(timestamp * 1000);
    const adjustedTimestamp = timestamp - (date.getTimezoneOffset() * 60);

    // !4m7!4m6!2m3!6e{timeType}!7e2!8j{timestamp}!3e0!5i{routeIndex}
    // 3e0 means driving.
    const dataString = `!4m7!4m6!2m3!6e${timeType}!7e2!8j${adjustedTimestamp}!3e0!5i${routeIndex}`;
    return `https://www.google.com/maps/dir/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}/data=${dataString}`;
  }

  /** Format seconds into human-readable duration string */
  private formatDuration(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.round((totalSeconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes} min`;
  }

  /** Generate mock data when no API key is available */
  private generateMockSlotResult(
    timestamp: number,
    dto: AnalyzeRoutesDto,
  ): TimeSlotResult {
    const time = new Date(timestamp * 1000);
    const timeStr = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`;

    const baseDuration = 1800 + Math.floor(Math.random() * 1800); // 30-60 min

    const createMockRoute = (summary: string, factor: number, index: number): RouteResult => {
      const adjusted = Math.round(baseDuration * factor);
      const mapsUrl = this.buildGoogleMapsUrl(dto.origin, dto.destination, timestamp, dto.tripMode, index);
      return {
        summary,
        distanceMeters: 25000 + Math.floor(Math.random() * 15000),
        distanceText: `${(25 + Math.random() * 15).toFixed(1)} km`,
        durations: {
          optimisticSeconds: Math.round(adjusted * 0.85),
          bestGuessSeconds: adjusted,
          pessimisticSeconds: Math.round(adjusted * 1.25),
          optimisticText: this.formatDuration(Math.round(adjusted * 0.85)),
          bestGuessText: this.formatDuration(adjusted),
          pessimisticText: this.formatDuration(Math.round(adjusted * 1.25)),
        },
        mapsUrl,
      };
    };

    const routes = [createMockRoute('Main Route', 1, 0)];
    if (dto.alternativeRoutesEnabled) {
      routes.push(createMockRoute('Alternative 1', 1.15, 1));
      routes.push(createMockRoute('Alternative 2', 1.3, 2));
    }

    const selectedIndex = this.selectRouteIndex(
      routes,
      dto.targetTrafficModel,
      dto.selectedAlternativeRouteDuration,
    );

    return {
      time: timeStr,
      timestamp,
      selectedRoute: routes[selectedIndex],
      alternativeRoutes: routes.filter((_, i) => i !== selectedIndex),
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
