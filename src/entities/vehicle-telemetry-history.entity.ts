import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('vehicle_telemetry_history')
@Index(['vehicleId', 'timestamp'])
export class VehicleTelemetryHistory {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  vehicleId: string;

  @Column('numeric')
  soc: number;

  @Column('numeric')
  kwhDeliveredDc: number;

  @Column('numeric')
  batteryTemp: number;

  @Column({ type: 'timestamp' })
  timestamp: Date;
}
