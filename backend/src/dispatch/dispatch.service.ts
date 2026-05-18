import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DispatchOrderStatus,
  TruckDepartureStatus,
  WithdrawalStatus,
} from '../common/enums';
import { AuditService } from '../common/services/audit.service';
import { AuthenticatedUser } from '../common/interfaces/jwt-payload.interface';
import { toNumber } from '../common/utils/decimal.util';
import {
  DispatchOrder,
  InventoryEntry,
  ScaleEvent,
  TruckDeparture,
  WithdrawalRequest,
} from '../entities';

@Injectable()
export class DispatchService {
  constructor(
    @InjectRepository(ScaleEvent)
    private readonly scaleEventRepository: Repository<ScaleEvent>,
    @InjectRepository(TruckDeparture)
    private readonly truckDepartureRepository: Repository<TruckDeparture>,
    @InjectRepository(DispatchOrder)
    private readonly dispatchOrderRepository: Repository<DispatchOrder>,
    @InjectRepository(InventoryEntry)
    private readonly inventoryEntryRepository: Repository<InventoryEntry>,
    @InjectRepository(WithdrawalRequest)
    private readonly withdrawalRepository: Repository<WithdrawalRequest>,
    private readonly auditService: AuditService,
  ) {}

  async getDispatchedQtyForOrder(dispatchOrderId: number): Promise<number> {
    const result = await this.truckDepartureRepository
      .createQueryBuilder('td')
      .innerJoin('td.scaleEvent', 'se')
      .select('COALESCE(SUM(se.net_weight_mt), 0)', 'total')
      .where('se.dispatch_order_id = :dispatchOrderId', { dispatchOrderId })
      .andWhere('td.status = :status', {
        status: TruckDepartureStatus.AUTHORIZED,
      })
      .getRawOne<{ total: string }>();
    return toNumber(result?.total);
  }

  async getTruckQueue() {
    const orders = await this.dispatchOrderRepository.find({
      where: { status: DispatchOrderStatus.ACTIVE },
      relations: [
        'withdrawalRequest',
        'withdrawalRequest.client',
        'withdrawalRequest.product',
        'scaleEvents',
        'scaleEvents.truckDeparture',
      ],
      order: { id: 'ASC' },
    });

    return Promise.all(
      orders.map(async (order) => {
        const dispatchedSoFar = await this.getDispatchedQtyForOrder(order.id);
        const authorizedQty = toNumber(order.authorizedQtyMt);
        const trucks = (order.scaleEvents ?? [])
          .filter((se) => !se.truckDeparture)
          .map((se) => ({
            scaleEventId: se.id,
            truckPlate: se.truckPlate,
            netWeightMt: toNumber(se.netWeightMt),
            grossWeightKg: toNumber(se.grossWeightKg),
            tareWeightKg: toNumber(se.tareWeightKg),
            timestamp: se.timestamp,
          }));

        return {
          dispatchOrderId: order.id,
          client: order.withdrawalRequest?.client,
          product: order.withdrawalRequest?.product,
          authorizedQtyMt: authorizedQty,
          dispatchedSoFar,
          remainingAuthorized: authorizedQty - dispatchedSoFar,
          trucks,
        };
      }),
    );
  }

  async authorize(scaleEventId: number, user: AuthenticatedUser) {
    const scaleEvent = await this.scaleEventRepository.findOne({
      where: { id: scaleEventId },
      relations: [
        'dispatchOrder',
        'dispatchOrder.withdrawalRequest',
        'truckDeparture',
      ],
    });
    if (!scaleEvent) {
      throw new NotFoundException(`Scale event ${scaleEventId} not found`);
    }
    if (scaleEvent.truckDeparture) {
      throw new UnprocessableEntityException(
        'Truck departure already processed for this scale event',
      );
    }

    const order = scaleEvent.dispatchOrder;
    if (!order || order.status !== DispatchOrderStatus.ACTIVE) {
      throw new UnprocessableEntityException('Dispatch order is not ACTIVE');
    }

    const netWeight = toNumber(scaleEvent.netWeightMt);
    const dispatchedSoFar = await this.getDispatchedQtyForOrder(order.id);
    const authorizedQty = toNumber(order.authorizedQtyMt);
    const remaining = authorizedQty - dispatchedSoFar;

    if (netWeight > remaining) {
      throw new UnprocessableEntityException(
        `Net weight (${netWeight} MT) would exceed remaining authorized balance (${remaining.toFixed(3)} MT)`,
      );
    }

    await this.truckDepartureRepository.save(
      this.truckDepartureRepository.create({
        scaleEventId: scaleEvent.id,
        authorizedBy: user.userId,
        status: TruckDepartureStatus.AUTHORIZED,
        authorizedAt: new Date(),
      }),
    );

    const withdrawal = order.withdrawalRequest;
    if (withdrawal) {
      await this.inventoryEntryRepository.save(
        this.inventoryEntryRepository.create({
          clientId: withdrawal.clientId,
          productId: withdrawal.productId,
          quantityMt: -netWeight,
          entryDate: new Date().toISOString().slice(0, 10),
          notes: `Dispatch deduction — order #${order.id}, scale event #${scaleEvent.id}`,
        }),
      );
    }

    const newDispatched = dispatchedSoFar + netWeight;
    if (newDispatched >= authorizedQty) {
      order.status = DispatchOrderStatus.COMPLETED;
      await this.dispatchOrderRepository.save(order);
      if (withdrawal) {
        withdrawal.status = WithdrawalStatus.COMPLETED;
        await this.withdrawalRepository.save(withdrawal);
      }
    }

    await this.auditService.log(
      user.userId,
      'AUTHORIZE_DEPARTURE',
      'scale_events',
      scaleEventId,
      undefined,
      { netWeightMt: netWeight, dispatchOrderId: order.id },
    );

    return { success: true, scaleEventId, netWeightMt: netWeight };
  }

  async reject(
    scaleEventId: number,
    user: AuthenticatedUser,
    rejectionReason: string,
  ) {
    const scaleEvent = await this.scaleEventRepository.findOne({
      where: { id: scaleEventId },
      relations: ['truckDeparture'],
    });
    if (!scaleEvent) {
      throw new NotFoundException(`Scale event ${scaleEventId} not found`);
    }
    if (scaleEvent.truckDeparture) {
      throw new UnprocessableEntityException(
        'Truck departure already processed for this scale event',
      );
    }

    await this.truckDepartureRepository.save(
      this.truckDepartureRepository.create({
        scaleEventId: scaleEvent.id,
        authorizedBy: user.userId,
        status: TruckDepartureStatus.REJECTED,
        rejectionReason,
        authorizedAt: new Date(),
      }),
    );

    await this.auditService.log(
      user.userId,
      'REJECT_DEPARTURE',
      'scale_events',
      scaleEventId,
      undefined,
      { rejectionReason },
    );

    return { success: true, scaleEventId, status: TruckDepartureStatus.REJECTED };
  }
}
