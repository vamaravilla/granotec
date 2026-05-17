import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { WithdrawalStatus } from '../common/enums';
import { Client } from './client.entity';
import { DispatchOrder } from './dispatch-order.entity';
import { Product } from './product.entity';

@Entity({ name: 'withdrawal_requests' })
export class WithdrawalRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  clientId: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({
    name: 'requested_qty_mt',
    type: 'decimal',
    precision: 18,
    scale: 3,
  })
  requestedQtyMt: number;

  @Column({ name: 'desired_date', type: 'date' })
  desiredDate: string;

  @Column({ type: 'nvarchar', length: 20, enum: WithdrawalStatus })
  status: WithdrawalStatus;

  @Column({ name: 'rejection_reason', type: 'nvarchar', length: 'max', nullable: true })
  rejectionReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt: Date;

  @ManyToOne(() => Client, (client) => client.withdrawalRequests, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => Product, (product) => product.withdrawalRequests, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @OneToMany(() => DispatchOrder, (order) => order.withdrawalRequest)
  dispatchOrders: DispatchOrder[];
}
