import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Organisation, OrganisationSchema } from '../organisations/schemas/organisation.schema';
import { Worker, WorkerSchema } from '../workers/schemas/worker.schema';
import { SeedService } from './seed.service';
import { SupabaseAdminService } from '../auth/supabase-admin.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI as string),
    MongooseModule.forFeature([
      { name: Organisation.name, schema: OrganisationSchema },
      { name: Worker.name, schema: WorkerSchema },
    ]),
  ],
  providers: [SeedService, SupabaseAdminService],
})
export class SeedModule {}
