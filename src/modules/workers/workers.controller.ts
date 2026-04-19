import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { WorkersService } from './workers.service';
import { TimelogsService } from '../timelogs/timelogs.service';
import { CreateWorkerDto } from './dto/create-worker.dto';
import { UpdateWorkerDto } from './dto/update-worker.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';

@ApiTags('workers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('workers')
export class WorkersController {
  constructor(
    private readonly workersService: WorkersService,
    private readonly timelogsService: TimelogsService,
  ) {}

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateWorkerDto, @Req() req: any) {
    return this.workersService.create(dto, req.user.organisationId);
  }

  @Get()
  @Roles('admin')
  findAll(@Req() req: any) {
    return this.workersService.findAll(req.user.organisationId);
  }

  @Get(':id')
  @Roles('admin')
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.workersService.findOne(id, req.user.organisationId);
  }

  @Patch(':id')
  @Roles('admin')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateWorkerDto,
    @Req() req: any,
  ) {
    return this.workersService.update(id, dto, req.user.organisationId);
  }

  @Delete(':id')
  @Roles('admin')
  deactivate(@Param('id') id: string, @Req() req: any) {
    return this.workersService.deactivate(id, req.user.organisationId);
  }

  @Get(':id/timelogs')
  @Roles('admin')
  getWorkerTimelogs(
    @Param('id') id: string,
    @Req() req: any,
    @Query() query: any,
  ) {
    return this.timelogsService.findAll(req.user, { ...query, workerId: id });
  }
}
