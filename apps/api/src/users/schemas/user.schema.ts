import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { Organization } from '../../organizations/schemas/organization.schema';

export type UserDocument = HydratedDocument<User>;

export enum UserRole {
  Admin = 'admin',
  Member = 'member',
}

@Schema()
export class User {
  @Prop({ required: true, trim: true })
  firstName!: string;

  @Prop({ required: true, trim: true })
  lastName!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: Organization.name })
  organizationId!: Types.ObjectId;

  @Prop({ enum: UserRole, default: UserRole.Member })
  role!: UserRole;
}

export const UserSchema = SchemaFactory.createForClass(User);
