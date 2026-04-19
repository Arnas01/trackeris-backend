import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type TimeLogDocument = HydratedDocument<TimeLog>;

@Schema({ timestamps: true })
export class TimeLog {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Organisation',
    required: true,
  })
  organisationId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Worker',
    required: true,
  })
  workerId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'SiteObject',
    required: true,
  })
  objectId: Types.ObjectId;

  @Prop({ required: true })
  checkInAt: Date;

  @Prop()
  checkOutAt: Date;

  @Prop()
  durationMinutes: number;

  @Prop({
    type: {
      lat: Number,
      lng: Number,
      accuracyMeters: Number,
    },
  })
  checkInLocation: {
    lat: number;
    lng: number;
    accuracyMeters: number;
  };

  @Prop()
  distanceAtCheckIn: number;

  @Prop({ default: false })
  geoVerified: boolean;

  @Prop({ default: false })
  manualOverride: boolean;

  @Prop({ default: false })
  lowGpsAccuracy: boolean;

  @Prop({ default: false })
  autoClosed: boolean;

  @Prop({ enum: ['active', 'completed'], default: 'active' })
  status: string;

  @Prop()
  notes: string;
}

export const TimeLogSchema = SchemaFactory.createForClass(TimeLog);
TimeLogSchema.index({ organisationId: 1 });
TimeLogSchema.index({ organisationId: 1, workerId: 1 });
TimeLogSchema.index({ organisationId: 1, objectId: 1 });
TimeLogSchema.index({ organisationId: 1, checkInAt: -1 });
TimeLogSchema.index({ organisationId: 1, status: 1 });
TimeLogSchema.index({ workerId: 1, status: 1 });
