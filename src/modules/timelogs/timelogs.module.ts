import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TimelogsController } from './timelogs.controller';
import { TimelogsService } from './timelogs.service';
import { TimeLog, TimeLogSchema } from './schemas/timelog.schema';
import { SiteObject, ObjectSchema } from '../objects/schemas/object.schema';
import { Worker, WorkerSchema } from '../workers/schemas/worker.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TimeLog.name, schema: TimeLogSchema },
      { name: SiteObject.name, schema: ObjectSchema },
      { name: Worker.name, schema: WorkerSchema },
    ]),
  ],
  controllers: [TimelogsController],
  providers: [TimelogsService],
  exports: [TimelogsService, MongooseModule],
})
export class TimelogsModule {}
