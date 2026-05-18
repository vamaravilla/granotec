import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WithdrawalStatus } from '../common/enums';
import { AuditService } from '../common/services/audit.service';
import { DispatchOrder, WithdrawalRequest } from '../entities';
import { BalanceService } from '../inventory/balance.service';
import { WithdrawalService } from './withdrawal.service';

describe('WithdrawalService', () => {
  let service: WithdrawalService;

  const balanceService = {
    getAvailableBalance: jest.fn(),
  };
  const auditService = { log: jest.fn() };
  const withdrawalRepo = {
    save: jest.fn(),
    create: jest.fn((data) => data),
    findOne: jest.fn(),
  };
  const dispatchOrderRepo = {};

  const clientUser = {
    userId: 1,
    email: 'client@granotec.local',
    role: 'CLIENT' as const,
    clientId: 10,
  };

  const createDto = {
    productId: 2,
    requestedQtyMt: 500,
    desiredDate: '2026-06-01',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WithdrawalService,
        { provide: BalanceService, useValue: balanceService },
        { provide: AuditService, useValue: auditService },
        {
          provide: getRepositoryToken(WithdrawalRequest),
          useValue: withdrawalRepo,
        },
        {
          provide: getRepositoryToken(DispatchOrder),
          useValue: dispatchOrderRepo,
        },
      ],
    }).compile();

    service = module.get(WithdrawalService);
  });

  describe('create', () => {
    it('throws BadRequestException when requested quantity exceeds available balance', async () => {
      balanceService.getAvailableBalance.mockResolvedValue(400);

      await expect(service.create(clientUser, createDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(clientUser, createDto)).rejects.toThrow(
        /exceeds available balance/i,
      );
      expect(withdrawalRepo.save).not.toHaveBeenCalled();
    });

    it('creates a PENDING withdrawal when quantity is within available balance', async () => {
      balanceService.getAvailableBalance.mockResolvedValue(1000);
      withdrawalRepo.save.mockResolvedValue({ id: 99, ...createDto });
      withdrawalRepo.findOne.mockResolvedValue({
        id: 99,
        status: WithdrawalStatus.PENDING,
        clientId: 10,
        productId: 2,
        requestedQtyMt: 500,
        desiredDate: '2026-06-01',
      });

      const result = await service.create(clientUser, createDto);

      expect(balanceService.getAvailableBalance).toHaveBeenCalledWith(10, 2);
      expect(withdrawalRepo.save).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        1,
        'CREATE',
        'withdrawal_requests',
        99,
        undefined,
        expect.objectContaining({ status: WithdrawalStatus.PENDING }),
      );
      expect(result.status).toBe(WithdrawalStatus.PENDING);
    });

    it('throws when CLIENT user has no clientId', async () => {
      await expect(
        service.create({ ...clientUser, clientId: undefined }, createDto),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
