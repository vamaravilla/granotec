import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnprocessableEntityException } from '@nestjs/common';
import { DispatchOrderStatus } from '../common/enums';
import { DispatchOrder, ScaleEvent } from '../entities';
import { ScaleService } from './scale.service';

describe('ScaleService', () => {
  let service: ScaleService;

  const scaleEventRepo = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn((data) => data),
  };
  const dispatchOrderRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScaleService,
        { provide: getRepositoryToken(ScaleEvent), useValue: scaleEventRepo },
        { provide: getRepositoryToken(DispatchOrder), useValue: dispatchOrderRepo },
      ],
    }).compile();

    service = module.get(ScaleService);
  });

  const dto = {
    orderId: 1,
    truckPlate: 'ABC-123',
    grossWeightKg: 25000,
    tareWeightKg: 10000,
    timestamp: '2026-05-17T10:00:00Z',
    scaleEventExternalId: 'EXT-001',
  };

  it('returns existing record for duplicate scale_event_external_id', async () => {
    const existing = { id: 5, scaleEventExternalId: 'EXT-001' };
    scaleEventRepo.findOne.mockResolvedValue(existing);

    const result = await service.receiveWeight(dto);

    expect(result).toBe(existing);
    expect(scaleEventRepo.save).not.toHaveBeenCalled();
  });

  it('throws 422 when dispatch order is not ACTIVE', async () => {
    scaleEventRepo.findOne.mockResolvedValue(null);
    dispatchOrderRepo.findOne.mockResolvedValue({
      id: 1,
      status: DispatchOrderStatus.COMPLETED,
    });

    await expect(service.receiveWeight(dto)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('calculateNetWeightMt converts kg to MT', () => {
    expect(service.calculateNetWeightMt(25000, 10000)).toBe(15);
  });
});
