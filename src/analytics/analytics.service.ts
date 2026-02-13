import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleTelemetryHistory } from '../entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from '../entities/meter-telemetry-history.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(VehicleTelemetryHistory)
    private vehicleRepo: Repository<VehicleTelemetryHistory>,

    @InjectRepository(MeterTelemetryHistory)
    private meterRepo: Repository<MeterTelemetryHistory>,
  ) {}

  async getPerformance(vehicleId: string) {
    const vehicleResult = await this.vehicleRepo.query(
      `
      SELECT 
        SUM("kwhDeliveredDc") as total_dc,
        AVG("batteryTemp") as avg_temp
      FROM vehicle_telemetry_history
      WHERE "vehicleId" = $1
      AND "timestamp" >= NOW() - INTERVAL '24 HOURS'
      `,
      [vehicleId],
    );

    const meterResult = await this.meterRepo.query(
      `
      SELECT 
        SUM("kwhConsumedAc") as total_ac
      FROM meter_telemetry_history
      WHERE "meterId" = $1
      AND "timestamp" >= NOW() - INTERVAL '24 HOURS'
      `,
      [vehicleId],
    );

    const totalDc = Number(vehicleResult[0]?.total_dc || 0);
    const totalAc = Number(meterResult[0]?.total_ac || 0);
    const avgTemp = Number(vehicleResult[0]?.avg_temp || 0);

    const efficiency = totalAc > 0 ? totalDc / totalAc : 0;

    return {
      vehicleId,
      totalAc,
      totalDc,
      efficiency,
      avgBatteryTemp: avgTemp,
      healthStatus: efficiency < 0.85 ? 'POTENTIAL_FAULT' : 'OK',
    };
  }
}
