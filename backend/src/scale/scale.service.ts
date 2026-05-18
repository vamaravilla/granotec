import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DispatchOrderStatus } from '../common/enums';
import { toNumber } from '../common/utils/decimal.util';
import { DispatchOrder, ScaleEvent } from '../entities';
import { ReceiveWeightDto } from './dto/receive-weight.dto';

@Injectable()
export class ScaleService {
  constructor(
    @InjectRepository(ScaleEvent)
    private readonly scaleEventRepository: Repository<ScaleEvent>,
    @InjectRepository(DispatchOrder)
    private readonly dispatchOrderRepository: Repository<DispatchOrder>,
  ) {}

  calculateNetWeightMt(grossWeightKg: number, tareWeightKg: number): number {
    return (grossWeightKg - tareWeightKg) / 1000;
  }

  async receiveWeight(dto: ReceiveWeightDto) {
    const existing = await this.scaleEventRepository.findOne({
      where: { scaleEventExternalId: dto.scaleEventExternalId },
      relations: ['dispatchOrder'],
    });
    if (existing) {
      return existing;
    }

    const order = await this.dispatchOrderRepository.findOne({
      where: { id: dto.orderId },
    });
    if (!order) {
      throw new UnprocessableEntityException(
        `Dispatch order ${dto.orderId} not found`,
      );
    }
    if (order.status !== DispatchOrderStatus.ACTIVE) {
      throw new UnprocessableEntityException(
        `Dispatch order ${dto.orderId} is not ACTIVE (status: ${order.status})`,
      );
    }

    const event = await this.scaleEventRepository.save(
      this.scaleEventRepository.create({
        dispatchOrderId: dto.orderId,
        truckPlate: dto.truckPlate,
        grossWeightKg: dto.grossWeightKg,
        tareWeightKg: dto.tareWeightKg,
        timestamp: new Date(dto.timestamp),
        scaleEventExternalId: dto.scaleEventExternalId,
      }),
    );

    const saved = await this.scaleEventRepository.findOne({
      where: { id: event.id },
    });

    return {
      ...saved,
      netWeightMt: toNumber(saved?.netWeightMt),
    };
  }
}
