import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Organisation } from './schemas/organisation.schema';

@Injectable()
export class OrganisationsService {
  constructor(
    @InjectModel(Organisation.name)
    private readonly organisationModel: Model<Organisation>,
  ) {}

  async findById(id: string): Promise<Organisation | null> {
    return this.organisationModel.findById(id).exec();
  }

  async create(name: string, slug: string): Promise<Organisation> {
    return this.organisationModel.create({ name, slug });
  }
}
