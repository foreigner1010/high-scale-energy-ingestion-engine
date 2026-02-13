import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { VehicleTelemetryHistory } from './entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from './entities/meter-telemetry-history.entity';
import { VehicleLiveStatus } from './entities/vehicle-live-status.entity';
import { MeterLiveStatus } from './entities/meter-live-status.entity';
import { IngestionModule } from './ingestion/ingestion.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [
        VehicleTelemetryHistory,
        MeterTelemetryHistory,
        VehicleLiveStatus,
        MeterLiveStatus,
      ],
      synchronize: true,
    }),
    IngestionModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
