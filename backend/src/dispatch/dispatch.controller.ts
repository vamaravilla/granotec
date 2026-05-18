import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { JWT_AUTH_SCHEME } from '../common/constants/swagger.constants';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import type { AuthenticatedUser } from '../common/interfaces/jwt-payload.interface';
import {
  AuthorizeTruckResponseDto,
  RejectTruckResponseDto,
  TruckQueueItemDto,
} from './dto/dispatch-response.dto';
import { RejectTruckDto } from './dto/reject-truck.dto';
import { DispatchService } from './dispatch.service';

@ApiTags('Dispatch')
@ApiBearerAuth(JWT_AUTH_SCHEME)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dispatch')
export class DispatchController {
  constructor(private readonly dispatchService: DispatchService) {}

  @Get('trucks')
  @Roles(UserRole.WEIGHER)
  @ApiOperation({
    summary: 'Truck queue grouped by dispatch order',
    description:
      'Lists pending scale events per ACTIVE order with dispatched totals and remaining authorized quantity.',
  })
  @ApiOkResponse({ type: TruckQueueItemDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getTrucks() {
    return this.dispatchService.getTruckQueue();
  }

  @Patch('trucks/:scale_event_id/authorize')
  @Roles(UserRole.WEIGHER)
  @ApiOperation({
    summary: 'Authorize truck departure',
    description:
      'Deducts net weight from client inventory. Completes order and withdrawal when fully dispatched.',
  })
  @ApiParam({ name: 'scale_event_id', type: Number, example: 10 })
  @ApiOkResponse({ type: AuthorizeTruckResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiUnprocessableEntityResponse({
    description: 'Order not active, already processed, or weight exceeds remaining balance',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  authorize(
    @Param('scale_event_id', ParseIntPipe) scaleEventId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.dispatchService.authorize(scaleEventId, user);
  }

  @Patch('trucks/:scale_event_id/reject')
  @Roles(UserRole.WEIGHER)
  @ApiOperation({ summary: 'Reject truck departure with reason' })
  @ApiParam({ name: 'scale_event_id', type: Number, example: 10 })
  @ApiOkResponse({ type: RejectTruckResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiUnprocessableEntityResponse({ type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  reject(
    @Param('scale_event_id', ParseIntPipe) scaleEventId: number,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RejectTruckDto,
  ) {
    return this.dispatchService.reject(scaleEventId, user, dto.rejectionReason);
  }
}
