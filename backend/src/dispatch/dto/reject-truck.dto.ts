import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class RejectTruckDto {
  @ApiProperty({ example: 'Weight discrepancy detected' })
  @IsString()
  @MinLength(3)
  rejectionReason: string;
}
