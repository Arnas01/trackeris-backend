import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Organisation } from '../organisations/schemas/organisation.schema';
import { Worker } from '../workers/schemas/worker.schema';
import { SupabaseAdminService } from '../auth/supabase-admin.service';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(Organisation.name)
    private readonly organisationModel: Model<Organisation>,
    @InjectModel(Worker.name)
    private readonly workerModel: Model<Worker>,
    private readonly supabaseAdmin: SupabaseAdminService,
  ) {}

  async seedAdmin() {
    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;
    const name = process.env.SEED_ADMIN_NAME;

    if (!email || !password || !name) {
      throw new Error(
        'SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_NAME must be set in .env',
      );
    }

    const existing = await this.workerModel.findOne({ email });
    if (existing) {
      throw new Error(`Admin with email ${email} already exists`);
    }

    let org = await this.organisationModel.findOne({ slug: 'acme-construction' });
    if (!org) {
      org = await this.organisationModel.create({
        name: 'Acme Construction',
        slug: 'acme-construction',
      });
      this.logger.log(`Organisation created: ${org.name}`);
    }

    const { supabaseId } = await this.supabaseAdmin.createUser(
      email,
      password,
      name,
    );

    await this.workerModel.create({
      organisationId: org._id,
      supabaseId,
      name,
      email,
      role: 'admin',
      isActive: true,
    });

    this.logger.log(`Admin created: ${email} / ${password}`);
  }
}
