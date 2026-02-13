import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('meter_live_status')
export class MeterLiveStatus {
  @PrimaryColumn()
  meterId: string;

  @Column('numeric')
  kwhConsumedAc: number;

  @Column('numeric')
  voltage: number;

  @Column({ type: 'timestamp' })
  lastUpdated: Date;
}
