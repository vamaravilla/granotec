import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { InventoryEntry } from './inventory-entry.entity';
import { User } from './user.entity';
import { WithdrawalRequest } from './withdrawal-request.entity';

@Entity({ name: 'clients' })
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'company_name', type: 'nvarchar', length: 255 })
  companyName: string;

  @ManyToOne(() => User, (user) => user.clients, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => InventoryEntry, (entry) => entry.client)
  inventoryEntries: InventoryEntry[];

  @OneToMany(() => WithdrawalRequest, (request) => request.client)
  withdrawalRequests: WithdrawalRequest[];
}
