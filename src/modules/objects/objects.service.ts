import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SiteObject } from './schemas/object.schema';
import { Worker } from '../workers/schemas/worker.schema';
import { CreateObjectDto } from './dto/create-object.dto';
import { UpdateObjectDto } from './dto/update-object.dto';

@Injectable()
export class ObjectsService {
  constructor(
    @InjectModel(SiteObject.name)
    private readonly objectModel: Model<SiteObject>,
    @InjectModel(Worker.name) private readonly workerModel: Model<Worker>,
  ) {}

  async create(dto: CreateObjectDto, organisationId: Types.ObjectId) {
    return this.objectModel.create({ ...dto, organisationId });
  }

  async findAll(user: any) {
    const { organisationId, role, workerId } = user;
    if (role === 'admin') {
      return this.objectModel.find({ organisationId }).exec();
    }
    return this.objectModel
      .find({
        organisationId,
        assignedWorkers: workerId,
        status: 'active',
      })
      .exec();
  }

  async findOne(id: string, organisationId: Types.ObjectId) {
    const obj = await this.objectModel
      .findOne({ _id: id, organisationId })
      .exec();
    if (!obj) throw new NotFoundException('Object not found');
    return obj;
  }

  async update(
    id: string,
    dto: UpdateObjectDto,
    organisationId: Types.ObjectId,
  ) {
    const obj = await this.objectModel
      .findOneAndUpdate({ _id: id, organisationId }, dto, { new: true })
      .exec();
    if (!obj) throw new NotFoundException('Object not found');
    return obj;
  }

  async assignWorkers(
    id: string,
    workerIds: string[],
    organisationId: Types.ObjectId,
  ) {
    const obj = await this.objectModel
      .findOne({ _id: id, organisationId })
      .exec();
    if (!obj) throw new NotFoundException('Object not found');

    const workerObjectIds = workerIds.map((wid) => new Types.ObjectId(wid));

    const count = await this.workerModel.countDocuments({
      _id: { $in: workerObjectIds },
      organisationId,
    });

    if (count !== workerIds.length) {
      throw new BadRequestException(
        'One or more workers do not belong to this organisation',
      );
    }

    obj.assignedWorkers = workerObjectIds;
    await obj.save();
    return obj;
  }
}
