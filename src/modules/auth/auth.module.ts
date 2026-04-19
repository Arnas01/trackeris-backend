import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SupabaseAdminService } from './supabase-admin.service';
import {
  Organisation,
  OrganisationSchema,
} from '../organisations/schemas/organisation.schema';
import { Worker, WorkerSchema } from '../workers/schemas/worker.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Organisation.name, schema: OrganisationSchema },
      { name: Worker.name, schema: WorkerSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, SupabaseAdminService],
  exports: [SupabaseAdminService, MongooseModule],
})
export class AuthModule {}
