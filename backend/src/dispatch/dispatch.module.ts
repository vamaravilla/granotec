import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  DispatchOrder,
  InventoryEntry,
  ScaleEvent,
  TruckDeparture,
  WithdrawalRequest,
} from '../entities';
import { DispatchController } from './dispatch.controller';
import { DispatchService } from './dispatch.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ScaleEvent,
      TruckDeparture,
      DispatchOrder,
      InventoryEntry,
      WithdrawalRequest,
    ]),
  ],
  controllers: [DispatchController],
  providers: [DispatchService],
  exports: [DispatchService],
})
export class DispatchModule {}
