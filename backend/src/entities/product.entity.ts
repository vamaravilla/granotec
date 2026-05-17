import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ProductType } from '../common/enums';
import { InventoryEntry } from './inventory-entry.entity';
import { WithdrawalRequest } from './withdrawal-request.entity';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 255 })
  name: string;

  @Column({ type: 'nvarchar', length: 20, enum: ProductType })
  type: ProductType;

  @OneToMany(() => InventoryEntry, (entry) => entry.product)
  inventoryEntries: InventoryEntry[];

  @OneToMany(() => WithdrawalRequest, (request) => request.product)
  withdrawalRequests: WithdrawalRequest[];
}
