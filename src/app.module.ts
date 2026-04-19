import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './modules/auth/auth.module';
import { WorkersModule } from './modules/workers/workers.module';
import { ObjectsModule } from './modules/objects/objects.module';
import { TimelogsModule } from './modules/timelogs/timelogs.module';
import { OrganisationsModule } from './modules/organisations/organisations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI as string),
    OrganisationsModule,
    AuthModule,
    WorkersModule,
    ObjectsModule,
    TimelogsModule,
  ],
})
export class AppModule {}
