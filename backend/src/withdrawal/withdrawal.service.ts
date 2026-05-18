import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DispatchOrderStatus,
  UserRole,
  WithdrawalStatus,
} from '../common/enums';
import { AuditService } from '../common/services/audit.service';
import { AuthenticatedUser } from '../common/interfaces/jwt-payload.interface';
import { DispatchOrder, WithdrawalRequest } from '../entities';
import { BalanceService } from '../inventory/balance.service';
import { ApproveWithdrawalDto } from './dto/approve-withdrawal.dto';
import { CreateWithdrawalDto } from './dto/create-withdrawal.dto';
import { ListWithdrawalsQueryDto } from './dto/list-withdrawals-query.dto';

@Injectable()
export class WithdrawalService {
  constructor(
    @InjectRepository(WithdrawalRequest)
    private readonly withdrawalRepository: Repository<WithdrawalRequest>,
    @InjectRepository(DispatchOrder)
    private readonly dispatchOrderRepository: Repository<DispatchOrder>,
    private readonly balanceService: BalanceService,
    private readonly auditService: AuditService,
  ) {}

  async create(user: AuthenticatedUser, dto: CreateWithdrawalDto) {
    if (!user.clientId) {
      throw new BadRequestException('Client context is required');
    }

    const available = await this.balanceService.getAvailableBalance(
      user.clientId,
      dto.productId,
    );

    if (dto.requestedQtyMt > available) {
      throw new BadRequestException(
        `Requested quantity (${dto.requestedQtyMt} MT) exceeds available balance (${available.toFixed(3)} MT)`,
      );
    }

    const request = await this.withdrawalRepository.save(
      this.withdrawalRepository.create({
        clientId: user.clientId,
        productId: dto.productId,
        requestedQtyMt: dto.requestedQtyMt,
        desiredDate: dto.desiredDate,
        status: WithdrawalStatus.PENDING,
      }),
    );

    await this.auditService.log(
      user.userId,
      'CREATE',
      'withdrawal_requests',
      request.id,
      undefined,
      { status: WithdrawalStatus.PENDING, ...dto },
    );

    return this.findOne(request.id);
  }

  async findForUser(user: AuthenticatedUser, query: ListWithdrawalsQueryDto) {
    if (user.role === UserRole.CLIENT) {
      if (!user.clientId) {
        return [];
      }
      return this.withdrawalRepository.find({
        where: { clientId: user.clientId },
        relations: ['product', 'client', 'dispatchOrders'],
        order: { createdAt: 'DESC' },
      });
    }

    if (user.role === UserRole.COORDINATOR) {
      const qb = this.withdrawalRepository
        .createQueryBuilder('wr')
        .leftJoinAndSelect('wr.product', 'product')
        .leftJoinAndSelect('wr.client', 'client')
        .leftJoinAndSelect('wr.dispatchOrders', 'dispatchOrders')
        .where('wr.status = :status', { status: WithdrawalStatus.PENDING })
        .orderBy('wr.created_at', 'ASC');

      if (query.clientId) {
        qb.andWhere('wr.client_id = :clientId', { clientId: query.clientId });
      }
      if (query.productId) {
        qb.andWhere('wr.product_id = :productId', {
          productId: query.productId,
        });
      }
      if (query.desiredDate) {
        qb.andWhere('wr.desired_date = :desiredDate', {
          desiredDate: query.desiredDate,
        });
      }
      return qb.getMany();
    }

    return [];
  }

  async approve(
    id: number,
    user: AuthenticatedUser,
    dto: ApproveWithdrawalDto,
  ) {
    const request = await this.findOne(id);
    if (request.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException(
        `Only PENDING requests can be approved (current: ${request.status})`,
      );
    }

    const oldStatus = request.status;
    request.status = WithdrawalStatus.APPROVED;
    await this.withdrawalRepository.save(request);

    const dispatchOrder = await this.dispatchOrderRepository.save(
      this.dispatchOrderRepository.create({
        withdrawalRequestId: request.id,
        facilityId: dto.facilityId,
        authorizedQtyMt: dto.authorizedQtyMt,
        validFrom: dto.validFrom,
        validUntil: dto.validUntil,
        status: DispatchOrderStatus.ACTIVE,
      }),
    );

    await this.auditService.log(
      user.userId,
      'APPROVE',
      'withdrawal_requests',
      request.id,
      { status: oldStatus },
      { status: WithdrawalStatus.APPROVED, dispatchOrderId: dispatchOrder.id },
    );

    return this.findOne(id);
  }

  async reject(
    id: number,
    user: AuthenticatedUser,
    rejectionReason: string,
  ) {
    const request = await this.findOne(id);
    if (request.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException(
        `Only PENDING requests can be rejected (current: ${request.status})`,
      );
    }

    const oldStatus = request.status;
    request.status = WithdrawalStatus.REJECTED;
    request.rejectionReason = rejectionReason;
    await this.withdrawalRepository.save(request);

    await this.auditService.log(
      user.userId,
      'REJECT',
      'withdrawal_requests',
      request.id,
      { status: oldStatus },
      { status: WithdrawalStatus.REJECTED, rejectionReason },
    );

    return this.findOne(id);
  }

  async findOne(id: number) {
    const request = await this.withdrawalRepository.findOne({
      where: { id },
      relations: ['product', 'client', 'dispatchOrders', 'dispatchOrders.facility'],
    });
    if (!request) {
      throw new NotFoundException(`Withdrawal request ${id} not found`);
    }
    return request;
  }
}
