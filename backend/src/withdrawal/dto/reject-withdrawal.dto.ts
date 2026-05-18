import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class RejectWithdrawalDto {
  @ApiProperty({ example: 'Insufficient stock at selected facility' })
  @IsString()
  @MinLength(3)
  rejectionReason: string;
}
