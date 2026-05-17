import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DispatchOrderStatus } from '../common/enums';
import { Facility } from './facility.entity';
import { ScaleEvent } from './scale-event.entity';
import { WithdrawalRequest } from './withdrawal-request.entity';

@Entity({ name: 'dispatch_orders' })
export class DispatchOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'withdrawal_request_id' })
  withdrawalRequestId: number;

  @Column({ name: 'facility_id' })
  facilityId: number;

  @Column({
    name: 'authorized_qty_mt',
    type: 'decimal',
    precision: 18,
    scale: 3,
  })
  authorizedQtyMt: number;

  @Column({ name: 'valid_from', type: 'date' })
  validFrom: string;

  @Column({ name: 'valid_until', type: 'date' })
  validUntil: string;

  @Column({ type: 'nvarchar', length: 20, enum: DispatchOrderStatus })
  status: DispatchOrderStatus;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt: Date;

  @ManyToOne(() => WithdrawalRequest, (request) => request.dispatchOrders, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'withdrawal_request_id' })
  withdrawalRequest: WithdrawalRequest;

  @ManyToOne(() => Facility, (facility) => facility.dispatchOrders, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'facility_id' })
  facility: Facility;

  @OneToMany(() => ScaleEvent, (event) => event.dispatchOrder)
  scaleEvents: ScaleEvent[];
}
