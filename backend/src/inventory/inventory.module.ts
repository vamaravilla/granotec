import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  InventoryEntry,
  Product,
  TruckDeparture,
  WithdrawalRequest,
} from '../entities';
import { BalanceService } from './balance.service';
import { InventoryController } from './inventory.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InventoryEntry,
      WithdrawalRequest,
      TruckDeparture,
      Product,
    ]),
  ],
  controllers: [InventoryController],
  providers: [BalanceService],
  exports: [BalanceService],
})
export class InventoryModule {}
