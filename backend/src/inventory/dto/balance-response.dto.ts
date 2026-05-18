import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BalanceResponseDto {
  @ApiProperty({ example: 1 })
  clientId: number;

  @ApiProperty({ example: 2 })
  productId: number;

  @ApiPropertyOptional({ example: 'Yellow Corn' })
  productName?: string;

  @ApiProperty({ example: 8000, description: 'Sum of inventory entries (MT)' })
  totalEntries: number;

  @ApiProperty({ example: 1500, description: 'Sum of authorized departures (MT)' })
  totalDispatched: number;

  @ApiProperty({ example: 6500, description: 'totalEntries - totalDispatched' })
  balance: number;

  @ApiProperty({ example: 500, description: 'PENDING + APPROVED withdrawal reservations' })
  reservedQuantity: number;

  @ApiProperty({ example: 6000, description: 'balance - reservedQuantity' })
  availableBalance: number;
}
