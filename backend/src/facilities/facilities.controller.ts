import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JWT_AUTH_SCHEME } from '../common/constants/swagger.constants';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Facility } from '../entities';

@ApiTags('Facilities')
@ApiBearerAuth(JWT_AUTH_SCHEME)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.COORDINATOR)
@Controller('facilities')
export class FacilitiesController {
  constructor(
    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all facilities (silos and warehouses)' })
  @ApiOkResponse({ description: 'Facility list' })
  findAll() {
    return this.facilityRepository.find({ order: { code: 'ASC' } });
  }
}
