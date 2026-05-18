import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, Matches } from 'class-validator';
import { DispatchOrderStatus } from '../../common/enums';

export class VolumeQueryDto {
  @ApiPropertyOptional({ enum: ['daily', 'monthly'], default: 'daily' })
  @IsOptional()
  @IsEnum(['daily', 'monthly'])
  period?: 'daily' | 'monthly' = 'daily';
}

export class OrdersQueryDto {
  @ApiPropertyOptional({ enum: DispatchOrderStatus })
  @IsOptional()
  @IsEnum(DispatchOrderStatus)
  status?: DispatchOrderStatus;
}

export class TopClientsQueryDto {
  @ApiPropertyOptional({ example: '2026-05' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}$/)
  month?: string;
}
