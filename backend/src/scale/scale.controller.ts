import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { SCALE_API_KEY_SCHEME } from '../common/constants/swagger.constants';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { ReceiveWeightDto } from './dto/receive-weight.dto';
import { ScaleEventResponseDto } from './dto/scale-event-response.dto';
import { ScaleService } from './scale.service';

@ApiTags('Scale')
@Controller('scale')
export class ScaleController {
  constructor(private readonly scaleService: ScaleService) {}

  @Post('weight')
  @HttpCode(200)
  @UseGuards(ApiKeyGuard)
  @ApiSecurity(SCALE_API_KEY_SCHEME)
  @ApiOperation({
    summary: 'Receive a weight capture from the scale system',
    description:
      'Idempotent: duplicate `scale_event_external_id` returns the existing record. Returns 422 if dispatch order is not ACTIVE.',
  })
  @ApiOkResponse({
    description: 'Scale event recorded or existing event returned',
    type: ScaleEventResponseDto,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiUnauthorizedResponse({
    description: 'Invalid API key (when SCALE_API_KEY is configured)',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description: 'Dispatch order not found or not ACTIVE',
    type: ErrorResponseDto,
  })
  receiveWeight(@Body() dto: ReceiveWeightDto) {
    return this.scaleService.receiveWeight(dto);
  }
}
