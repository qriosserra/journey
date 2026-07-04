import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { DirectionsService } from './directions.service';
import { AnalyzeRoutesDto } from './dto/analyze-routes.dto';
import { AnalyzeRoutesResponse } from './dto/analyze-routes-response.dto';

@Controller('directions')
export class DirectionsController {
  constructor(private readonly directionsService: DirectionsService) {}

  @Get('validate')
  async validateLocation(
    @Query('address') address: string,
  ): Promise<{ valid: boolean }> {
    return this.directionsService.validateLocation(address);
  }

  @Get('autocomplete')
  async autocompleteLocation(
    @Query('input') input: string,
  ): Promise<{ placeId: string; description: string }[]> {
    return this.directionsService.autocompleteLocation(input);
  }

  @Post('analyze')
  async analyzeRoutes(
    @Body() dto: AnalyzeRoutesDto,
  ): Promise<AnalyzeRoutesResponse> {
    return this.directionsService.analyzeRoutes(dto);
  }
}
