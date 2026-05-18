import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnprocessableEntityException } from '@nestjs/common';
import { DispatchOrderStatus } from '../common/enums';
import {
  DispatchOrder,
  InventoryEntry,
  ScaleEvent,
  TruckDeparture,
  WithdrawalRequest,
} from '../entities';
import { AuditService } from '../common/services/audit.service';
import { DispatchService } from './dispatch.service';

describe('DispatchService', () => {
  let service: DispatchService;

  const mockQb = {
    innerJoin: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue({ total: '400' }),
  };

  const scaleEventRepo = { findOne: jest.fn(), createQueryBuilder: jest.fn() };
  const truckDepartureRepo = {
    createQueryBuilder: jest.fn(() => mockQb),
    save: jest.fn(),
    create: jest.fn((d) => d),
  };
  const dispatchOrderRepo = { save: jest.fn(), find: jest.fn() };
  const inventoryEntryRepo = { save: jest.fn(), create: jest.fn((d) => d) };
  const withdrawalRepo = { save: jest.fn() };
  const auditService = { log: jest.fn() };

  const user = { userId: 3, email: 'w@test.com', role: 'WEIGHER' as const };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DispatchService,
        { provide: getRepositoryToken(ScaleEvent), useValue: scaleEventRepo },
        {
          provide: getRepositoryToken(TruckDeparture),
          useValue: truckDepartureRepo,
        },
        {
          provide: getRepositoryToken(DispatchOrder),
          useValue: dispatchOrderRepo,
        },
        {
          provide: getRepositoryToken(InventoryEntry),
          useValue: inventoryEntryRepo,
        },
        {
          provide: getRepositoryToken(WithdrawalRequest),
          useValue: withdrawalRepo,
        },
        { provide: AuditService, useValue: auditService },
      ],
    }).compile();

    service = module.get(DispatchService);
  });

  describe('authorize', () => {
    it('throws UnprocessableEntityException when net weight exceeds remaining authorized balance', async () => {
    scaleEventRepo.findOne.mockResolvedValue({
      id: 10,
      netWeightMt: '200',
      truckDeparture: null,
      dispatchOrder: {
        id: 1,
        status: DispatchOrderStatus.ACTIVE,
        authorizedQtyMt: '500',
        withdrawalRequest: { clientId: 1, productId: 1 },
      },
    });
    mockQb.getRawOne.mockResolvedValue({ total: '400' });

    await expect(service.authorize(10, user)).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(truckDepartureRepo.save).not.toHaveBeenCalled();
    });

    it('authorizes departure when net weight is within remaining balance', async () => {
      scaleEventRepo.findOne.mockResolvedValue({
        id: 10,
        netWeightMt: '50',
        truckDeparture: null,
        dispatchOrder: {
          id: 1,
          status: DispatchOrderStatus.ACTIVE,
          authorizedQtyMt: '500',
          withdrawalRequest: { clientId: 1, productId: 1 },
        },
      });
      mockQb.getRawOne.mockResolvedValue({ total: '100' });

      const result = await service.authorize(10, user);

      expect(result.success).toBe(true);
      expect(truckDepartureRepo.save).toHaveBeenCalled();
      expect(inventoryEntryRepo.save).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalled();
    });
  });
});
