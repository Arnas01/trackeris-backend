import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Organisation } from '../organisations/schemas/organisation.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Organisation.name)
    private readonly organisationModel: Model<Organisation>,
  ) {}

  async getMe(user: any) {
    const org = await this.organisationModel.findById(user.organisationId).exec();
    return {
      workerId: user.workerId,
      name: user.name,
      email: user.email,
      role: user.role,
      organisation: { id: org?._id, name: org?.name },
      isActive: true,
    };
  }
}
