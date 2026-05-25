import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type PreferencesDocument = HydratedDocument<Preferences>;

export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export enum UserTableColumn {
  FirstName = 'firstName',
  LastName = 'lastName',
  Email = 'email',
  Role = 'role',
}

export enum UserTableSort {
  FirstName = 'firstName',
  LastName = 'lastName',
  Email = 'email',
}

@Schema({ _id: false })
export class TablePreferences {
  @Prop({
    default: [
      UserTableColumn.FirstName,
      UserTableColumn.LastName,
      UserTableColumn.Email,
      UserTableColumn.Role,
    ],
    enum: UserTableColumn,
    type: [String],
  })
  visibleColumns!: UserTableColumn[];

  @Prop({ default: UserTableSort.LastName, enum: UserTableSort })
  defaultSort!: UserTableSort;
}

export const TablePreferencesSchema = SchemaFactory.createForClass(TablePreferences);

@Schema({ timestamps: { createdAt: false, updatedAt: true } })
export class Preferences {
  @Prop({ required: true, unique: true, type: MongooseSchema.Types.ObjectId, ref: User.name })
  userId!: Types.ObjectId;

  @Prop({ enum: Theme, default: Theme.Light })
  theme!: Theme;

  @Prop({
    default: () => ({
      visibleColumns: [
        UserTableColumn.FirstName,
        UserTableColumn.LastName,
        UserTableColumn.Email,
        UserTableColumn.Role,
      ],
      defaultSort: UserTableSort.LastName,
    }),
    type: TablePreferencesSchema,
  })
  tablePreferences!: TablePreferences;

  updatedAt!: Date;
}

export const PreferencesSchema = SchemaFactory.createForClass(Preferences);
