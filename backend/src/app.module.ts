import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { DirectionsModule } from './directions/directions.module';
import { PresetsModule } from './presets/presets.module';

@Module({
  imports: [PrismaModule, DirectionsModule, PresetsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
