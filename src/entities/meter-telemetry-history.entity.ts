import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('meter_telemetry_history')
@Index(['meterId', 'timestamp'])
export class MeterTelemetryHistory {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  meterId: string;

  @Column('numeric')
  kwhConsumedAc: number;

  @Column('numeric')
  voltage: number;

  @Column({ type: 'timestamp' })
  timestamp: Date;
}
