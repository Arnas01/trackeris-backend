import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type SiteObjectDocument = HydratedDocument<SiteObject>;

@Schema({ timestamps: true })
export class SiteObject {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Organisation',
    required: true,
  })
  organisationId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  address: string;

  @Prop()
  description: string;

  @Prop({
    type: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      radiusMeters: { type: Number, default: 100 },
    },
    required: true,
  })
  geofence: {
    lat: number;
    lng: number;
    radiusMeters: number;
  };

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Worker' }],
    default: [],
  })
  assignedWorkers: Types.ObjectId[];

  @Prop({ enum: ['active', 'inactive'], default: 'active' })
  status: string;
}

export const ObjectSchema = SchemaFactory.createForClass(SiteObject);
ObjectSchema.index({ organisationId: 1 });
ObjectSchema.index({ organisationId: 1, status: 1 });
ObjectSchema.index({ assignedWorkers: 1 });
