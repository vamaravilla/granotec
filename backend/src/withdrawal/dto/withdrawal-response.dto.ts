import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WithdrawalStatus } from '../../common/enums';

export class WithdrawalProductDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Yellow Corn' })
  name: string;

  @ApiProperty({ example: 'corn' })
  type: string;
}

export class WithdrawalClientDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Agro Norte S.A.' })
  companyName: string;
}

export class WithdrawalResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1 })
  clientId: number;

  @ApiProperty({ example: 1 })
  productId: number;

  @ApiProperty({ example: 500 })
  requestedQtyMt: number;

  @ApiProperty({ example: '2026-06-01' })
  desiredDate: string;

  @ApiProperty({ enum: WithdrawalStatus, example: WithdrawalStatus.PENDING })
  status: WithdrawalStatus;

  @ApiPropertyOptional({ example: null })
  rejectionReason?: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional({ type: WithdrawalClientDto })
  client?: WithdrawalClientDto;

  @ApiPropertyOptional({ type: WithdrawalProductDto })
  product?: WithdrawalProductDto;
}
