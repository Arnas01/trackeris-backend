import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type WorkerDocument = HydratedDocument<Worker>;

@Schema({ timestamps: true })
export class Worker {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Organisation',
    required: true,
  })
  organisationId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  supabaseId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  phone: string;

  @Prop({ enum: ['worker', 'admin'], default: 'worker' })
  role: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const WorkerSchema = SchemaFactory.createForClass(Worker);
WorkerSchema.index({ supabaseId: 1 }, { unique: true });
WorkerSchema.index({ organisationId: 1 });
WorkerSchema.index({ organisationId: 1, email: 1 }, { unique: true });
WorkerSchema.index({ organisationId: 1, isActive: 1 });

WorkerSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    const r = ret as unknown as Record<string, unknown>;
    r['id'] = r['_id'];
    delete r['_id'];
    delete r['__v'];
    delete r['supabaseId'];
    return r;
  },
});
