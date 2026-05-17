import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TruckDepartureStatus } from '../common/enums';
import { ScaleEvent } from './scale-event.entity';
import { User } from './user.entity';

@Entity({ name: 'truck_departures' })
export class TruckDeparture {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'scale_event_id', unique: true })
  scaleEventId: number;

  @Column({ name: 'authorized_by' })
  authorizedBy: number;

  @Column({ type: 'nvarchar', length: 20, enum: TruckDepartureStatus })
  status: TruckDepartureStatus;

  @Column({ name: 'rejection_reason', type: 'nvarchar', length: 'max', nullable: true })
  rejectionReason: string | null;

  @Column({ name: 'authorized_at', type: 'datetime2' })
  authorizedAt: Date;

  @OneToOne(() => ScaleEvent, (event) => event.truckDeparture, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'scale_event_id' })
  scaleEvent: ScaleEvent;

  @ManyToOne(() => User, (user) => user.truckDepartures, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'authorized_by' })
  authorizedByUser: User;
}
