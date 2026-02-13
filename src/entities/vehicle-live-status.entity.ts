import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('vehicle_live_status')
export class VehicleLiveStatus {
  @PrimaryColumn()
  vehicleId: string;

  @Column('numeric')
  soc: number;

  @Column('numeric')
  kwhDeliveredDc: number;

  @Column('numeric')
  batteryTemp: number;

  @Column({ type: 'timestamp' })
  lastUpdated: Date;
}
