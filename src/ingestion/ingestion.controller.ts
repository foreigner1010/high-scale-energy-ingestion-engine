import { Controller, Post, Body } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { VehicleTelemetryDto } from './dto/vehicle-telemetry.dto';
import { MeterTelemetryDto } from './dto/meter-telemetry.dto';

@Controller('v1/ingest')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post('vehicle')
  async ingestVehicle(@Body() body: VehicleTelemetryDto) {
    await this.ingestionService.ingestVehicle(body);
    return { message: 'Vehicle telemetry ingested successfully' };
  }

  @Post('meter')
  async ingestMeter(@Body() body: MeterTelemetryDto) {
    await this.ingestionService.ingestMeter(body);
    return { message: 'Meter telemetry ingested successfully' };
  }
}
