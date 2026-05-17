import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Client } from './client.entity';
import { Product } from './product.entity';

@Entity({ name: 'inventory_entries' })
export class InventoryEntry {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  clientId: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({
    name: 'quantity_mt',
    type: 'decimal',
    precision: 18,
    scale: 3,
  })
  quantityMt: number;

  @Column({ name: 'entry_date', type: 'date' })
  entryDate: string;

  @Column({ type: 'nvarchar', length: 'max', nullable: true })
  notes: string | null;

  @ManyToOne(() => Client, (client) => client.inventoryEntries, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => Product, (product) => product.inventoryEntries, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
