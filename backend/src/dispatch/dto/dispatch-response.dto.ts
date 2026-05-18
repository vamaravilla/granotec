import { ApiProperty } from '@nestjs/swagger';

export class PendingTruckDto {
  @ApiProperty({ example: 10 })
  scaleEventId: number;

  @ApiProperty({ example: 'ABC-123' })
  truckPlate: string;

  @ApiProperty({ example: 15 })
  netWeightMt: number;

  @ApiProperty({ example: 25000 })
  grossWeightKg: number;

  @ApiProperty({ example: 10000 })
  tareWeightKg: number;

  @ApiProperty()
  timestamp: Date;
}

export class TruckQueueItemDto {
  @ApiProperty({ example: 1 })
  dispatchOrderId: number;

  @ApiProperty({ example: 500 })
  authorizedQtyMt: number;

  @ApiProperty({ example: 200 })
  dispatchedSoFar: number;

  @ApiProperty({ example: 300 })
  remainingAuthorized: number;

  @ApiProperty({ type: [PendingTruckDto] })
  trucks: PendingTruckDto[];
}

export class AuthorizeTruckResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 10 })
  scaleEventId: number;

  @ApiProperty({ example: 15 })
  netWeightMt: number;
}

export class RejectTruckResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 10 })
  scaleEventId: number;

  @ApiProperty({ example: 'REJECTED' })
  status: string;
}
