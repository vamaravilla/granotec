import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JWT_AUTH_SCHEME } from '../common/constants/swagger.constants';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { DashboardService } from './dashboard.service';
import {
  OrdersQueryDto,
  TopClientsQueryDto,
  VolumeQueryDto,
} from './dto/dashboard-query.dto';
import {
  BalanceResponseDto,
  DashboardSummaryDto,
  TopClientDto,
  VolumeItemDto,
} from './dto/dashboard-response.dto';

@ApiTags('Dashboard')
@ApiBearerAuth(JWT_AUTH_SCHEME)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPERVISOR)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('balances')
  @ApiOperation({ summary: 'Total balance per client per product' })
  @ApiOkResponse({ type: BalanceResponseDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getBalances() {
    return this.dashboardService.getBalances();
  }

  @Get('volume')
  @ApiOperation({
    summary: 'Total MT dispatched per day or month',
    description: 'Aggregates AUTHORIZED truck departures only.',
  })
  @ApiOkResponse({ type: VolumeItemDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getVolume(@Query() query: VolumeQueryDto) {
    return this.dashboardService.getVolume(query.period ?? 'daily');
  }

  @Get('orders')
  @ApiOperation({
    summary: 'Dispatch orders with linked client and product info',
    description: 'Optional filter by order status.',
  })
  @ApiOkResponse({ description: 'Dispatch orders with relations' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getOrders(@Query() query: OrdersQueryDto) {
    return this.dashboardService.getOrders(query.status);
  }

  @Get('top-clients')
  @ApiOperation({
    summary: 'Top 5 clients by dispatched volume in a month',
    description: 'Defaults to current month when `month` is omitted.',
  })
  @ApiOkResponse({ type: TopClientDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getTopClients(@Query() query: TopClientsQueryDto) {
    return this.dashboardService.getTopClients(query.month);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Dashboard summary cards' })
  @ApiOkResponse({ type: DashboardSummaryDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getSummary() {
    return this.dashboardService.getSummary();
  }
}
