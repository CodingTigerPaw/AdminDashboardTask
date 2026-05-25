import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OrganizationDocument = HydratedDocument<Organization>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Organization {
  @Prop({ required: true, trim: true })
  name!: string;

  createdAt!: Date;
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);
