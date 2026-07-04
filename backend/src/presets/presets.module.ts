import { Module } from '@nestjs/common';
import {
  LocationsController,
  TimePairsController,
  PresetsController,
} from './presets.controller';
import { PresetsService } from './presets.service';

@Module({
  controllers: [LocationsController, TimePairsController, PresetsController],
  providers: [PresetsService],
})
export class PresetsModule {}
