import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DispatchOrder } from './dispatch-order.entity';
import { TruckDeparture } from './truck-departure.entity';

@Entity({ name: 'scale_events' })
export class ScaleEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'dispatch_order_id' })
  dispatchOrderId: number;

  @Column({ name: 'truck_plate', type: 'nvarchar', length: 20 })
  truckPlate: string;

  @Column({
    name: 'gross_weight_kg',
    type: 'decimal',
    precision: 18,
    scale: 3,
  })
  grossWeightKg: number;

  @Column({
    name: 'tare_weight_kg',
    type: 'decimal',
    precision: 18,
    scale: 3,
  })
  tareWeightKg: number;

  @Column({
    name: 'net_weight_mt',
    type: 'decimal',
    precision: 18,
    scale: 3,
    insert: false,
    update: false,
  })
  netWeightMt: number;

  @Column({ type: 'datetime2' })
  timestamp: Date;

  @Column({
    name: 'scale_event_external_id',
    type: 'nvarchar',
    length: 100,
    unique: true,
  })
  scaleEventExternalId: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt: Date;

  @ManyToOne(() => DispatchOrder, (order) => order.scaleEvents, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'dispatch_order_id' })
  dispatchOrder: DispatchOrder;

  @OneToOne(() => TruckDeparture, (departure) => departure.scaleEvent)
  truckDeparture: TruckDeparture;
}
