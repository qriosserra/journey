import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PresetsService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Saved Locations ---

  findAllLocations() {
    return this.prisma.saved_location.findMany({
      orderBy: { order: 'asc' },
    });
  }

  findLocationById(id: number) {
    return this.prisma.saved_location.findUniqueOrThrow({ where: { id } });
  }

  async createLocation(data: {
    label: string;
    address: string;
    latitude: number;
    longitude: number;
  }) {
    const maxOrderLocation = await this.prisma.saved_location.findFirst({
      orderBy: { order: 'desc' },
    });
    const order = maxOrderLocation ? maxOrderLocation.order + 1 : 0;
    return this.prisma.saved_location.create({ data: { ...data, order } });
  }

  updateLocation(
    id: number,
    data: {
      label?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
    },
  ) {
    return this.prisma.saved_location.update({ where: { id }, data });
  }

  deleteLocation(id: number) {
    return this.prisma.saved_location.delete({ where: { id } });
  }

  async reorderLocations(locationIds: number[]) {
    // We use a transaction to update all locations' orders
    const updates = locationIds.map((id, index) =>
      this.prisma.saved_location.update({
        where: { id },
        data: { order: index },
      }),
    );
    await this.prisma.$transaction(updates);
    return this.findAllLocations();
  }

  // --- Custom Time Pairs ---

  findAllTimePairs() {
    return this.prisma.custom_time_pair.findMany({
      orderBy: [{ order: 'asc' }, { created_at: 'desc' }],
    });
  }

  findTimePairById(id: number) {
    return this.prisma.custom_time_pair.findUniqueOrThrow({ where: { id } });
  }

  createTimePair(data: {
    label: string;
    start_time: string;
    end_time: string;
  }) {
    return this.prisma.custom_time_pair.create({ data });
  }

  async reorderTimePairs(timePairIds: number[]) {
    const updates = timePairIds.map((id, index) =>
      this.prisma.custom_time_pair.update({
        where: { id },
        data: { order: index },
      }),
    );
    await this.prisma.$transaction(updates);
    return this.findAllTimePairs();
  }

  updateTimePair(
    id: number,
    data: { label?: string; start_time?: string; end_time?: string },
  ) {
    return this.prisma.custom_time_pair.update({ where: { id }, data });
  }

  deleteTimePair(id: number) {
    return this.prisma.custom_time_pair.delete({ where: { id } });
  }

  // --- Form Presets ---

  findAllPresets() {
    return this.prisma.form_preset.findMany({
      include: {
        departure_location: true,
        destination_location: true,
        custom_time_pair: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  findPresetById(id: number) {
    return this.prisma.form_preset.findUniqueOrThrow({
      where: { id },
      include: {
        departure_location: true,
        destination_location: true,
        custom_time_pair: true,
      },
    });
  }

  createPreset(data: {
    name: string;
    departure_location_id?: number | null;
    destination_location_id?: number | null;
    departure_text?: string | null;
    destination_text?: string | null;
    custom_time_pair_id?: number | null;
    start_time?: string | null;
    end_time?: string | null;
    interval: number;
    trip_mode: string;
    target_traffic_model: string;
    include_optimistic: boolean;
    include_best_guess: boolean;
    include_pessimistic: boolean;
    selected_traffic_model_duration: string;
    alternative_routes_enabled: boolean;
    selected_alternative_route_duration: string;
  }) {
    return this.prisma.form_preset.create({
      data,
      include: {
        departure_location: true,
        destination_location: true,
        custom_time_pair: true,
      },
    });
  }

  updatePreset(
    id: number,
    data: {
      name?: string;
      departure_location_id?: number | null;
      destination_location_id?: number | null;
      departure_text?: string | null;
      destination_text?: string | null;
      custom_time_pair_id?: number | null;
      start_time?: string | null;
      end_time?: string | null;
      interval?: number;
      trip_mode?: string;
      target_traffic_model?: string;
      include_optimistic?: boolean;
      include_best_guess?: boolean;
      include_pessimistic?: boolean;
      selected_traffic_model_duration?: string;
      alternative_routes_enabled?: boolean;
      selected_alternative_route_duration?: string;
    },
  ) {
    return this.prisma.form_preset.update({
      where: { id },
      data,
      include: {
        departure_location: true,
        destination_location: true,
        custom_time_pair: true,
      },
    });
  }

  deletePreset(id: number) {
    return this.prisma.form_preset.delete({ where: { id } });
  }
}
