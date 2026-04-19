import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WorkersController } from './workers.controller';
import { WorkersService } from './workers.service';
import { Worker, WorkerSchema } from './schemas/worker.schema';
import { AuthModule } from '../auth/auth.module';
import { TimelogsModule } from '../timelogs/timelogs.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Worker.name, schema: WorkerSchema }]),
    AuthModule,
    TimelogsModule,
  ],
  controllers: [WorkersController],
  providers: [WorkersService],
  exports: [MongooseModule],
})
export class WorkersModule {}
