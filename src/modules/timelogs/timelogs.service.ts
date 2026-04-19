import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TimeLog } from './schemas/timelog.schema';
import { SiteObject } from '../objects/schemas/object.schema';
import { CheckInDto } from './dto/checkin.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { haversineDistance } from '../../common/geo.utils';

@Injectable()
export class TimelogsService {
  constructor(
    @InjectModel(TimeLog.name) private readonly timeLogModel: Model<TimeLog>,
    @InjectModel(SiteObject.name)
    private readonly objectModel: Model<SiteObject>,
  ) {}

  async checkIn(dto: CheckInDto, user: any) {
    const { workerId, organisationId } = user;

    const existing = await this.timeLogModel.findOne({
      workerId,
      status: 'active',
    });
    if (existing) throw new ConflictException('Already checked in');

    const assignedObjects = await this.objectModel.find({
      organisationId,
      assignedWorkers: workerId,
      status: 'active',
    });

    const withDistances = assignedObjects.map((obj) => ({
      obj,
      distance: haversineDistance(
        dto.lat,
        dto.lng,
        obj.geofence.lat,
        obj.geofence.lng,
      ),
    }));

    const geoMatch = withDistances.find(
      ({ obj, distance }) => distance <= obj.geofence.radiusMeters,
    );

    let matchedObj: (typeof withDistances)[0]['obj'] | null = null;
    let manualOverride = false;
    let geoVerified = false;

    if (geoMatch) {
      matchedObj = geoMatch.obj;
      geoVerified = true;
    } else if (dto.objectId) {
      const manualObj = assignedObjects.find(
        (o) => o._id.toString() === dto.objectId,
      );
      if (!manualObj) {
        throw new ForbiddenException(
          'Object not in your assigned list or not active',
        );
      }
      matchedObj = manualObj;
      manualOverride = true;
    } else {
      const nearby = withDistances
        .sort((a, b) => a.distance - b.distance)
        .map(({ obj, distance }) => ({
          id: obj._id,
          name: obj.name,
          distanceMeters: Math.round(distance),
        }));
      throw new BadRequestException({ code: 'OUT_OF_RANGE', nearbyObjects: nearby });
    }

    const distance = withDistances.find(
      (d) => d.obj._id.toString() === matchedObj!._id.toString(),
    )!.distance;

    const timelog = await this.timeLogModel.create({
      organisationId,
      workerId,
      objectId: matchedObj._id,
      checkInAt: new Date(),
      checkInLocation: {
        lat: dto.lat,
        lng: dto.lng,
        accuracyMeters: dto.accuracyMeters,
      },
      distanceAtCheckIn: Math.round(distance),
      geoVerified,
      manualOverride,
      lowGpsAccuracy: dto.accuracyMeters > 50,
      status: 'active',
    });

    return timelog.populate('objectId', 'name');
  }

  async checkOut(dto: CheckoutDto, user: any) {
    const { workerId, organisationId } = user;

    const timelog = await this.timeLogModel.findOne({
      workerId,
      organisationId,
      status: 'active',
    });
    if (!timelog) throw new NotFoundException('No active check-in found');

    const now = new Date();
    const durationMinutes = Math.round(
      (now.getTime() - timelog.checkInAt.getTime()) / 60000,
    );

    timelog.checkOutAt = now;
    timelog.durationMinutes = durationMinutes;
    timelog.status = 'completed';
    if (dto.notes) timelog.notes = dto.notes;
    await timelog.save();

    return timelog;
  }

  async getActive(user: any) {
    const { workerId, organisationId, role } = user;
    const filter: any = { organisationId, status: 'active' };
    if (role === 'worker') filter.workerId = workerId;
    return this.timeLogModel
      .find(filter)
      .populate('workerId', 'name')
      .populate('objectId', 'name')
      .exec();
  }

  async findAll(user: any, query: any) {
    const { workerId, organisationId, role } = user;
    const filter: any = { organisationId };

    if (role === 'worker') {
      filter.workerId = workerId;
    } else if (query.workerId) {
      filter.workerId = new Types.ObjectId(query.workerId);
    }

    if (query.objectId) filter.objectId = new Types.ObjectId(query.objectId);
    if (query.status) filter.status = query.status;
    if (query.geoVerified !== undefined)
      filter.geoVerified = query.geoVerified === 'true';

    if (query.from || query.to) {
      filter.checkInAt = {};
      if (query.from) filter.checkInAt.$gte = new Date(query.from);
      if (query.to) filter.checkInAt.$lte = new Date(query.to);
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 50;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.timeLogModel
        .find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ checkInAt: -1 })
        .populate('workerId', 'name')
        .populate('objectId', 'name')
        .exec(),
      this.timeLogModel.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }
}
