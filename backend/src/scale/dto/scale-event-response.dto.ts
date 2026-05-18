import { ApiProperty } from '@nestjs/swagger';

export class ScaleEventResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1 })
  dispatchOrderId: number;

  @ApiProperty({ example: 'ABC-123' })
  truckPlate: string;

  @ApiProperty({ example: 25000 })
  grossWeightKg: number;

  @ApiProperty({ example: 10000 })
  tareWeightKg: number;

  @ApiProperty({ example: 15, description: 'Computed: (gross - tare) / 1000' })
  netWeightMt: number;

  @ApiProperty({ example: '2026-05-17T10:00:00.000Z' })
  timestamp: Date;

  @ApiProperty({ example: 'SCALE-EVT-001' })
  scaleEventExternalId: string;

  @ApiProperty()
  createdAt: Date;
}
