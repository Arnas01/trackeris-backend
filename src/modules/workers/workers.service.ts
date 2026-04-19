import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Worker } from './schemas/worker.schema';
import { CreateWorkerDto } from './dto/create-worker.dto';
import { UpdateWorkerDto } from './dto/update-worker.dto';
import { SupabaseAdminService } from '../auth/supabase-admin.service';

@Injectable()
export class WorkersService {
  constructor(
    @InjectModel(Worker.name) private readonly workerModel: Model<Worker>,
    private readonly supabaseAdmin: SupabaseAdminService,
  ) {}

  async create(dto: CreateWorkerDto, organisationId: Types.ObjectId) {
    const existing = await this.workerModel.findOne({
      organisationId,
      email: dto.email,
    });
    if (existing) {
      throw new ConflictException('A worker with this email already exists in your organisation');
    }

    const { supabaseId } = await this.supabaseAdmin.createUser(
      dto.email,
      dto.password,
      dto.name,
    );

    return this.workerModel.create({
      organisationId,
      supabaseId,
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      role: dto.role || 'worker',
      isActive: true,
    });
  }

  async findAll(organisationId: Types.ObjectId) {
    return this.workerModel.find({ organisationId }).exec();
  }

  async findOne(id: string, organisationId: Types.ObjectId) {
    const worker = await this.workerModel
      .findOne({ _id: id, organisationId })
      .exec();
    if (!worker) throw new NotFoundException('Worker not found');
    return worker;
  }

  async update(
    id: string,
    dto: UpdateWorkerDto,
    organisationId: Types.ObjectId,
  ) {
    const worker = await this.workerModel
      .findOneAndUpdate({ _id: id, organisationId }, dto, { new: true })
      .exec();
    if (!worker) throw new NotFoundException('Worker not found');
    return worker;
  }

  async deactivate(id: string, organisationId: Types.ObjectId) {
    const worker = await this.workerModel
      .findOne({ _id: id, organisationId })
      .exec();
    if (!worker) throw new NotFoundException('Worker not found');

    worker.isActive = false;
    await worker.save();

    await this.supabaseAdmin.deleteUser(worker.supabaseId);
    return { message: 'Worker deactivated' };
  }
}
