import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DispatchOrder, ScaleEvent } from '../entities';
import { ScaleController } from './scale.controller';
import { ScaleService } from './scale.service';

@Module({
  imports: [TypeOrmModule.forFeature([ScaleEvent, DispatchOrder])],
  controllers: [ScaleController],
  providers: [ScaleService],
  exports: [ScaleService],
})
export class ScaleModule {}
