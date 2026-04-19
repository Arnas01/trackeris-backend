import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TimelogsService } from './timelogs.service';
import { CheckInDto } from './dto/checkin.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';

@ApiTags('timelogs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('timelogs')
export class TimelogsController {
  constructor(private readonly timelogsService: TimelogsService) {}

  @Post('checkin')
  checkIn(@Body() dto: CheckInDto, @Req() req: any) {
    return this.timelogsService.checkIn(dto, req.user);
  }

  @Post('checkout')
  checkOut(@Body() dto: CheckoutDto, @Req() req: any) {
    return this.timelogsService.checkOut(dto, req.user);
  }

  @Get('active')
  getActive(@Req() req: any) {
    return this.timelogsService.getActive(req.user);
  }

  @Get()
  findAll(@Req() req: any, @Query() query: any) {
    return this.timelogsService.findAll(req.user, query);
  }
}
