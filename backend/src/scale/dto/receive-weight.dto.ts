import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, IsString, Min } from 'class-validator';

export class ReceiveWeightDto {
  @ApiProperty({ description: 'Dispatch order ID', example: 1 })
  @IsInt()
  orderId: number;

  @ApiProperty({ example: 'ABC-123' })
  @IsString()
  truckPlate: string;

  @ApiProperty({ example: 25000 })
  @IsNumber()
  @Min(0)
  grossWeightKg: number;

  @ApiProperty({ example: 10000 })
  @IsNumber()
  @Min(0)
  tareWeightKg: number;

  @ApiProperty({ example: '2026-05-17T10:00:00Z' })
  @IsDateString()
  timestamp: string;

  @ApiProperty({ description: 'Unique idempotency key from the scale system' })
  @IsString()
  scaleEventExternalId: string;
}
