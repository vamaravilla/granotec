import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, Min } from 'class-validator';

export class CreateWithdrawalDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  productId: number;

  @ApiProperty({ example: 500 })
  @IsNumber()
  @Min(0.001)
  requestedQtyMt: number;

  @ApiProperty({ example: '2026-06-01' })
  @IsDateString()
  desiredDate: string;
}
