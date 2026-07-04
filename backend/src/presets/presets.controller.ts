import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { PresetsService } from './presets.service';

// --- Saved Locations ---

@Controller('locations')
export class LocationsController {
  constructor(private readonly presetsService: PresetsService) {}

  @Get()
  findAll() {
    return this.presetsService.findAllLocations();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.presetsService.findLocationById(id);
  }

  @Put('reorder')
  reorder(@Body('locationIds') locationIds: number[]) {
    return this.presetsService.reorderLocations(locationIds);
  }

  @Post()
  create(
    @Body()
    body: {
      label: string;
      address: string;
      latitude: number;
      longitude: number;
    },
  ) {
    return this.presetsService.createLocation(body);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      label?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
    },
  ) {
    return this.presetsService.updateLocation(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.presetsService.deleteLocation(id);
  }
}

// --- Custom Time Pairs ---

@Controller('time-pairs')
export class TimePairsController {
  constructor(private readonly presetsService: PresetsService) {}

  @Get()
  findAll() {
    return this.presetsService.findAllTimePairs();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.presetsService.findTimePairById(id);
  }

  @Put('reorder')
  reorder(@Body('timePairIds') timePairIds: number[]) {
    return this.presetsService.reorderTimePairs(timePairIds);
  }

  @Post()
  create(
    @Body() body: { label: string; start_time: string; end_time: string },
  ) {
    return this.presetsService.createTimePair(body);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { label?: string; start_time?: string; end_time?: string },
  ) {
    return this.presetsService.updateTimePair(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.presetsService.deleteTimePair(id);
  }
}

// --- Form Presets ---

@Controller('presets')
export class PresetsController {
  constructor(private readonly presetsService: PresetsService) {}

  @Get()
  findAll() {
    return this.presetsService.findAllPresets();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.presetsService.findPresetById(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.presetsService.createPreset(body);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.presetsService.updatePreset(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.presetsService.deletePreset(id);
  }
}
