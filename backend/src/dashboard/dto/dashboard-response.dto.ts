import { ApiProperty } from '@nestjs/swagger';
import { BalanceResponseDto } from '../../inventory/dto/balance-response.dto';

export class VolumeItemDto {
  @ApiProperty({ example: '2026-05-17' })
  period: string;

  @ApiProperty({ example: 125.5 })
  totalMt: number;
}

export class TopClientDto {
  @ApiProperty({ example: 1 })
  clientId: number;

  @ApiProperty({ example: 'Agro Norte S.A.' })
  companyName: string;

  @ApiProperty({ example: 4500 })
  totalMt: number;
}

export class DashboardSummaryDto {
  @ApiProperty({ example: 3 })
  clients: number;

  @ApiProperty({ example: 2 })
  activeOrders: number;

  @ApiProperty({ example: 12500.5 })
  dispatchedThisMonth: number;
}

export { BalanceResponseDto };
