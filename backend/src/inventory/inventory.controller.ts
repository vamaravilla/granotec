import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JWT_AUTH_SCHEME } from '../common/constants/swagger.constants';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import type { AuthenticatedUser } from '../common/interfaces/jwt-payload.interface';
import { BalanceService } from './balance.service';
import { BalanceResponseDto } from './dto/balance-response.dto';

@ApiTags('Inventory')
@ApiBearerAuth(JWT_AUTH_SCHEME)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get('balance')
  @Roles(UserRole.CLIENT)
  @ApiOperation({
    summary: 'Available balance per product for the authenticated client',
    description:
      'availableBalance = (inventory entries − authorized departures) − PENDING/APPROVED withdrawal reservations',
  })
  @ApiOkResponse({ type: BalanceResponseDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  async getBalance(@CurrentUser() user: AuthenticatedUser) {
    if (!user.clientId) {
      return [];
    }
    return this.balanceService.getBalancesForClient(user.clientId);
  }

  @Get('balance/all')
  @Roles(UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Balances for all clients and products' })
  @ApiOkResponse({ type: BalanceResponseDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getAllBalances() {
    return this.balanceService.getAllBalances();
  }
}
