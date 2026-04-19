import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ObjectsService } from './objects.service';
import { TimelogsService } from '../timelogs/timelogs.service';
import { CreateObjectDto } from './dto/create-object.dto';
import { UpdateObjectDto } from './dto/update-object.dto';
import { AssignWorkersDto } from './dto/assign-workers.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';

@ApiTags('objects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('objects')
export class ObjectsController {
  constructor(
    private readonly objectsService: ObjectsService,
    private readonly timelogsService: TimelogsService,
  ) {}

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateObjectDto, @Req() req: any) {
    return this.objectsService.create(dto, req.user.organisationId);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.objectsService.findAll(req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.objectsService.findOne(id, req.user.organisationId);
  }

  @Patch(':id')
  @Roles('admin')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateObjectDto,
    @Req() req: any,
  ) {
    return this.objectsService.update(id, dto, req.user.organisationId);
  }

  @Post(':id/assign')
  @Roles('admin')
  assignWorkers(
    @Param('id') id: string,
    @Body() dto: AssignWorkersDto,
    @Req() req: any,
  ) {
    return this.objectsService.assignWorkers(
      id,
      dto.workerIds,
      req.user.organisationId,
    );
  }

  @Get(':id/timelogs')
  @Roles('admin')
  getObjectTimelogs(
    @Param('id') id: string,
    @Req() req: any,
    @Query() query: any,
  ) {
    return this.timelogsService.findAll(req.user, { ...query, objectId: id });
  }
}
