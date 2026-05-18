import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WithdrawalStatus } from '../common/enums';
import {
  InventoryEntry,
  Product,
  TruckDeparture,
  WithdrawalRequest,
} from '../entities';
import { BalanceService } from './balance.service';

describe('BalanceService', () => {
  let service: BalanceService;

  const mockQueryBuilder = {
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    getRawOne: jest.fn(),
  };

  const inventoryRepo = {
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
    find: jest.fn(),
  };
  const withdrawalRepo = {
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
    find: jest.fn().mockResolvedValue([]),
  };
  const truckDepartureRepo = {
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };
  const productRepo = {
    find: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceService,
        { provide: getRepositoryToken(InventoryEntry), useValue: inventoryRepo },
        {
          provide: getRepositoryToken(WithdrawalRequest),
          useValue: withdrawalRepo,
        },
        {
          provide: getRepositoryToken(TruckDeparture),
          useValue: truckDepartureRepo,
        },
        { provide: getRepositoryToken(Product), useValue: productRepo },
      ],
    }).compile();

    service = module.get(BalanceService);
  });

  it('getAvailableBalance subtracts pending/approved reservations', async () => {
    mockQueryBuilder.getRawOne
      .mockResolvedValueOnce({ total: '10000' })
      .mockResolvedValueOnce({ total: '2000' })
      .mockResolvedValueOnce({ total: '1500' });

    const available = await service.getAvailableBalance(1, 1);

    expect(available).toBe(6500);
    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      'wr.status IN (:...statuses)',
      {
        statuses: [WithdrawalStatus.PENDING, WithdrawalStatus.APPROVED],
      },
    );
  });

  it('getBalance returns entries minus dispatched', async () => {
    mockQueryBuilder.getRawOne
      .mockResolvedValueOnce({ total: '8000' })
      .mockResolvedValueOnce({ total: '3000' });

    const balance = await service.getBalance(1, 2);
    expect(balance).toBe(5000);
  });
});
