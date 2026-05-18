import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, Min } from 'class-validator';

export class ApproveWithdrawalDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  facilityId: number;

  @ApiProperty({ example: 500 })
  @IsNumber()
  @Min(0.001)
  authorizedQtyMt: number;

  @ApiProperty({ example: '2026-06-01' })
  @IsDateString()
  validFrom: string;

  @ApiProperty({ example: '2026-06-15' })
  @IsDateString()
  validUntil: string;
}
