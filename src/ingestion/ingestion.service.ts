import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { VehicleTelemetryHistory } from '../entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from '../entities/meter-telemetry-history.entity';
import { VehicleLiveStatus } from '../entities/vehicle-live-status.entity';
import { MeterLiveStatus } from '../entities/meter-live-status.entity';

@Injectable()
export class IngestionService {
  constructor(
    @InjectRepository(VehicleTelemetryHistory)
    private vehicleHistoryRepo: Repository<VehicleTelemetryHistory>,

    @InjectRepository(MeterTelemetryHistory)
    private meterHistoryRepo: Repository<MeterTelemetryHistory>,

    @InjectRepository(VehicleLiveStatus)
    private vehicleLiveRepo: Repository<VehicleLiveStatus>,

    @InjectRepository(MeterLiveStatus)
    private meterLiveRepo: Repository<MeterLiveStatus>,
  ) {}

  async ingestVehicle(data: any) {
    await this.vehicleHistoryRepo.save({
      vehicleId: data.vehicleId,
      soc: data.soc,
      kwhDeliveredDc: data.kwhDeliveredDc,
      batteryTemp: data.batteryTemp,
      timestamp: new Date(data.timestamp),
    });

    await this.vehicleLiveRepo
      .createQueryBuilder()
      .insert()
      .into(VehicleLiveStatus)
      .values({
        vehicleId: data.vehicleId,
        soc: data.soc,
        kwhDeliveredDc: data.kwhDeliveredDc,
        batteryTemp: data.batteryTemp,
        lastUpdated: new Date(data.timestamp),
      })
      .orUpdate(
        ['soc', 'kwhDeliveredDc', 'batteryTemp', 'lastUpdated'],
        ['vehicleId'],
      )
      .execute();
  }

  async ingestMeter(data: any) {
    await this.meterHistoryRepo.save({
      meterId: data.meterId,
      kwhConsumedAc: data.kwhConsumedAc,
      voltage: data.voltage,
      timestamp: new Date(data.timestamp),
    });

    await this.meterLiveRepo
      .createQueryBuilder()
      .insert()
      .into(MeterLiveStatus)
      .values({
        meterId: data.meterId,
        kwhConsumedAc: data.kwhConsumedAc,
        voltage: data.voltage,
        lastUpdated: new Date(data.timestamp),
      })
      .orUpdate(['kwhConsumedAc', 'voltage', 'lastUpdated'], ['meterId'])
      .execute();
  }
}
