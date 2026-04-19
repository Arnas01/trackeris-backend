import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ObjectsController } from './objects.controller';
import { ObjectsService } from './objects.service';
import { SiteObject, ObjectSchema } from './schemas/object.schema';
import { Worker, WorkerSchema } from '../workers/schemas/worker.schema';
import { TimelogsModule } from '../timelogs/timelogs.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SiteObject.name, schema: ObjectSchema },
      { name: Worker.name, schema: WorkerSchema },
    ]),
    TimelogsModule,
  ],
  controllers: [ObjectsController],
  providers: [ObjectsService],
  exports: [MongooseModule],
})
export class ObjectsModule {}
