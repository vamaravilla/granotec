import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WithdrawalStatus } from '../common/enums';
import { toNumber } from '../common/utils/decimal.util';
import {
  InventoryEntry,
  Product,
  TruckDeparture,
  WithdrawalRequest,
} from '../entities';
import { TruckDepartureStatus } from '../common/enums/truck-departure-status.enum';

export interface BalanceResult {
  clientId: number;
  productId: number;
  productName?: string;
  totalEntries: number;
  totalDispatched: number;
  balance: number;
  reservedQuantity: number;
  availableBalance: number;
}

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(InventoryEntry)
    private readonly inventoryEntryRepository: Repository<InventoryEntry>,
    @InjectRepository(WithdrawalRequest)
    private readonly withdrawalRequestRepository: Repository<WithdrawalRequest>,
    @InjectRepository(TruckDeparture)
    private readonly truckDepartureRepository: Repository<TruckDeparture>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getTotalEntries(clientId: number, productId: number): Promise<number> {
    const result = await this.inventoryEntryRepository
      .createQueryBuilder('ie')
      .select('COALESCE(SUM(ie.quantity_mt), 0)', 'total')
      .where('ie.client_id = :clientId', { clientId })
      .andWhere('ie.product_id = :productId', { productId })
      .getRawOne<{ total: string }>();
    return toNumber(result?.total);
  }

  async getTotalDispatched(clientId: number, productId: number): Promise<number> {
    const result = await this.truckDepartureRepository
      .createQueryBuilder('td')
      .innerJoin('td.scaleEvent', 'se')
      .innerJoin('se.dispatchOrder', 'dord')
      .innerJoin('dord.withdrawalRequest', 'wr')
      .select('COALESCE(SUM(se.net_weight_mt), 0)', 'total')
      .where('td.status = :status', { status: TruckDepartureStatus.AUTHORIZED })
      .andWhere('wr.client_id = :clientId', { clientId })
      .andWhere('wr.product_id = :productId', { productId })
      .getRawOne<{ total: string }>();
    return toNumber(result?.total);
  }

  async getReservedQuantity(
    clientId: number,
    productId: number,
  ): Promise<number> {
    const result = await this.withdrawalRequestRepository
      .createQueryBuilder('wr')
      .select('COALESCE(SUM(wr.requested_qty_mt), 0)', 'total')
      .where('wr.client_id = :clientId', { clientId })
      .andWhere('wr.product_id = :productId', { productId })
      .andWhere('wr.status IN (:...statuses)', {
        statuses: [WithdrawalStatus.PENDING, WithdrawalStatus.APPROVED],
      })
      .getRawOne<{ total: string }>();
    return toNumber(result?.total);
  }

  async getBalance(clientId: number, productId: number): Promise<number> {
    const [entries, dispatched] = await Promise.all([
      this.getTotalEntries(clientId, productId),
      this.getTotalDispatched(clientId, productId),
    ]);
    return entries - dispatched;
  }

  async getAvailableBalance(
    clientId: number,
    productId: number,
  ): Promise<number> {
    const [balance, reserved] = await Promise.all([
      this.getBalance(clientId, productId),
      this.getReservedQuantity(clientId, productId),
    ]);
    return balance - reserved;
  }

  async getBalanceDetail(
    clientId: number,
    productId: number,
    productName?: string,
  ): Promise<BalanceResult> {
    const [totalEntries, totalDispatched, reservedQuantity] = await Promise.all([
      this.getTotalEntries(clientId, productId),
      this.getTotalDispatched(clientId, productId),
      this.getReservedQuantity(clientId, productId),
    ]);
    const balance = totalEntries - totalDispatched;
    return {
      clientId,
      productId,
      productName,
      totalEntries,
      totalDispatched,
      balance,
      reservedQuantity,
      availableBalance: balance - reservedQuantity,
    };
  }

  async getBalancesForClient(clientId: number): Promise<BalanceResult[]> {
    const products = await this.productRepository.find({ order: { id: 'ASC' } });
    const balances: BalanceResult[] = [];
    for (const product of products) {
      const detail = await this.getBalanceDetail(
        clientId,
        product.id,
        product.name,
      );
      if (detail.totalEntries > 0 || detail.reservedQuantity > 0) {
        balances.push(detail);
      }
    }
    return balances;
  }

  async getAllBalances(): Promise<BalanceResult[]> {
    const entries = await this.inventoryEntryRepository
      .createQueryBuilder('ie')
      .select('DISTINCT ie.client_id', 'clientId')
      .addSelect('ie.product_id', 'productId')
      .getRawMany<{ clientId: number; productId: number }>();

    const pairs = new Map<string, { clientId: number; productId: number }>();
    for (const row of entries) {
      pairs.set(`${row.clientId}-${row.productId}`, row);
    }

    const withdrawals = await this.withdrawalRequestRepository.find({
      where: [
        { status: WithdrawalStatus.PENDING },
        { status: WithdrawalStatus.APPROVED },
      ],
    });
    for (const wr of withdrawals) {
      pairs.set(`${wr.clientId}-${wr.productId}`, {
        clientId: wr.clientId,
        productId: wr.productId,
      });
    }

    const products = await this.productRepository.find();
    const productMap = new Map(products.map((p) => [p.id, p.name]));

    const results: BalanceResult[] = [];
    for (const { clientId, productId } of pairs.values()) {
      results.push(
        await this.getBalanceDetail(
          clientId,
          productId,
          productMap.get(productId),
        ),
      );
    }
    return results;
  }
}
