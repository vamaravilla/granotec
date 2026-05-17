import { ViewColumn, ViewEntity } from 'typeorm';

/**
 * Maps the dbo.inventory_balances view created in schema.sql.
 * Pending/approved withdrawal reservations are applied at the service layer.
 */
@ViewEntity({
  name: 'inventory_balances',
  synchronize: false,
})
export class InventoryBalance {
  @ViewColumn({ name: 'client_id' })
  clientId: number;

  @ViewColumn({ name: 'product_id' })
  productId: number;

  @ViewColumn({ name: 'total_entries' })
  totalEntries: number;

  @ViewColumn({ name: 'total_dispatched' })
  totalDispatched: number;

  @ViewColumn({ name: 'available_balance' })
  availableBalance: number;
}
