import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DispatchOrderStatus, TruckDepartureStatus } from '../common/enums';
import { toNumber } from '../common/utils/decimal.util';
import { Client, DispatchOrder, TruckDeparture } from '../entities';
import { BalanceService } from '../inventory/balance.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly balanceService: BalanceService,
    @InjectRepository(DispatchOrder)
    private readonly dispatchOrderRepository: Repository<DispatchOrder>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(TruckDeparture)
    private readonly truckDepartureRepository: Repository<TruckDeparture>,
  ) {}

  getBalances() {
    return this.balanceService.getAllBalances();
  }

  async getVolume(period: 'daily' | 'monthly') {
    const qb = this.truckDepartureRepository
      .createQueryBuilder('td')
      .innerJoin('td.scaleEvent', 'se')
      .where('td.status = :status', {
        status: TruckDepartureStatus.AUTHORIZED,
      })
      .addSelect('COALESCE(SUM(se.net_weight_mt), 0)', 'totalMt');

    if (period === 'monthly') {
      qb.select("FORMAT(td.authorized_at, 'yyyy-MM')", 'period')
        .groupBy("FORMAT(td.authorized_at, 'yyyy-MM')")
        .orderBy('period', 'ASC');
    } else {
      qb.select('CAST(td.authorized_at AS DATE)', 'period')
        .groupBy('CAST(td.authorized_at AS DATE)')
        .orderBy('period', 'ASC');
    }

    const rows = await qb.getRawMany<{ period: string; totalMt: string }>();
    return rows.map((r) => ({
      period: r.period,
      totalMt: toNumber(r.totalMt),
    }));
  }

  async getOrders(status?: DispatchOrderStatus) {
    const where = status ? { status } : {};
    return this.dispatchOrderRepository.find({
      where,
      relations: [
        'withdrawalRequest',
        'withdrawalRequest.client',
        'withdrawalRequest.product',
        'facility',
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async getTopClients(month?: string) {
    const targetMonth =
      month ?? new Date().toISOString().slice(0, 7);

    const rows = await this.clientRepository
      .createQueryBuilder('c')
      .innerJoin('c.withdrawalRequests', 'wr')
      .innerJoin('wr.dispatchOrders', 'dord')
      .innerJoin('dord.scaleEvents', 'se')
      .innerJoin(
        'se.truckDeparture',
        'td',
        'td.status = :status',
        { status: TruckDepartureStatus.AUTHORIZED },
      )
      .select('c.id', 'clientId')
      .addSelect('c.company_name', 'companyName')
      .addSelect('COALESCE(SUM(se.net_weight_mt), 0)', 'totalMt')
      .where("FORMAT(td.authorized_at, 'yyyy-MM') = :month", {
        month: targetMonth,
      })
      .groupBy('c.id')
      .addGroupBy('c.company_name')
      .orderBy('totalMt', 'DESC')
      .limit(5)
      .getRawMany<{ clientId: number; companyName: string; totalMt: string }>();

    return rows.map((r) => ({
      clientId: r.clientId,
      companyName: r.companyName,
      totalMt: toNumber(r.totalMt),
    }));
  }

  async getSummary() {
    const clients = await this.clientRepository.count();
    const activeOrders = await this.dispatchOrderRepository.count({
      where: { status: DispatchOrderStatus.ACTIVE },
    });
    const currentMonth = new Date().toISOString().slice(0, 7);
    const topThisMonth = await this.getTopClients(currentMonth);
    const dispatchedThisMonth = topThisMonth.reduce(
      (sum, c) => sum + c.totalMt,
      0,
    );
    return { clients, activeOrders, dispatchedThisMonth };
  }
}
