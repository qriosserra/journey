import {
  IsString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export enum TripMode {
  DEPART_AT = 'depart_at',
  ARRIVE_BY = 'arrive_by',
}

export enum TrafficModel {
  OPTIMISTIC = 'optimistic',
  BEST_GUESS = 'best_guess',
  PESSIMISTIC = 'pessimistic',
}

export enum DurationSelection {
  SHORTEST = 'shortest',
  LONGEST = 'longest',
}

export enum DayType {
  WEEKDAYS = 'weekdays',
  WEEKEND = 'weekend',
}

export class AnalyzeRoutesDto {
  @IsString()
  origin: string;

  @IsString()
  destination: string;

  /** HH:mm format */
  @IsString()
  startTime: string;

  /** HH:mm format */
  @IsString()
  endTime: string;

  /** Date in YYYY-MM-DD format (defaults to today) */
  @IsOptional()
  @IsString()
  date?: string;

  @IsNumber()
  @Min(1)
  @Max(120)
  interval: number;

  @IsOptional()
  @IsEnum(DayType)
  dayType?: DayType;

  @IsEnum(TripMode)
  tripMode: TripMode;

  @IsEnum(TrafficModel)
  targetTrafficModel: TrafficModel;

  @IsBoolean()
  includeOptimistic: boolean;

  @IsBoolean()
  includeBestGuess: boolean;

  @IsBoolean()
  includePessimistic: boolean;

  @IsEnum(DurationSelection)
  selectedTrafficModelDuration: DurationSelection;

  @IsBoolean()
  alternativeRoutesEnabled: boolean;

  @IsEnum(DurationSelection)
  selectedAlternativeRouteDuration: DurationSelection;
}
