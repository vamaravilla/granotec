import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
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
import { ApproveWithdrawalDto } from './dto/approve-withdrawal.dto';
import { CreateWithdrawalDto } from './dto/create-withdrawal.dto';
import { ListWithdrawalsQueryDto } from './dto/list-withdrawals-query.dto';
import { RejectWithdrawalDto } from './dto/reject-withdrawal.dto';
import { WithdrawalResponseDto } from './dto/withdrawal-response.dto';
import { WithdrawalService } from './withdrawal.service';

@ApiTags('Withdrawals')
@ApiBearerAuth(JWT_AUTH_SCHEME)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('withdrawals')
export class WithdrawalController {
  constructor(private readonly withdrawalService: WithdrawalService) {}

  @Post()
  @Roles(UserRole.CLIENT)
  @ApiOperation({
    summary: 'Create a withdrawal request',
    description: 'Validates requested quantity against available balance (minus pending/approved requests).',
  })
  @ApiCreatedResponse({ type: WithdrawalResponseDto })
  @ApiBadRequestResponse({
    description: 'Quantity exceeds available balance or missing client context',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWithdrawalDto,
  ) {
    return this.withdrawalService.create(user, dto);
  }

  @Get()
  @Roles(UserRole.CLIENT, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'List withdrawal requests',
    description:
      'CLIENT: own requests. COORDINATOR: pending requests with optional filters.',
  })
  @ApiOkResponse({ type: WithdrawalResponseDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListWithdrawalsQueryDto,
  ) {
    return this.withdrawalService.findForUser(user, query);
  }

  @Patch(':id/approve')
  @Roles(UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Approve a pending withdrawal request',
    description: 'Creates an ACTIVE dispatch order and sets request status to APPROVED.',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: WithdrawalResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ApproveWithdrawalDto,
  ) {
    return this.withdrawalService.approve(id, user, dto);
  }

  @Patch(':id/reject')
  @Roles(UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Reject a pending withdrawal request',
    description: 'Releases reserved balance by setting status to REJECTED.',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: WithdrawalResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RejectWithdrawalDto,
  ) {
    return this.withdrawalService.reject(id, user, dto.rejectionReason);
  }
}
