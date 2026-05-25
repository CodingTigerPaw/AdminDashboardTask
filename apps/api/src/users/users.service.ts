import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';
import { Preferences, Theme } from '../preferences/schemas/preferences.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { User, UserRole } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Preferences.name) private readonly preferencesModel: Model<Preferences>,
  ) {}

  async findByOrganizationId(organizationId: string) {
    // User lists are tenant-scoped in the query itself and never filtered only
    // on the frontend.
    return this.userModel
      .find({ organizationId: new Types.ObjectId(organizationId) })
      .select('-password')
      .sort({ lastName: 1, firstName: 1 })
      .lean()
      .exec();
  }

  async createInOrganization(organizationId: string, createUserDto: CreateUserDto) {
    const email = createUserDto.email.toLowerCase();
    const existingUser = await this.userModel.exists({ email }).exec();

    if (existingUser) {
      throw new ConflictException('Email is already registered.');
    }

    const passwordHash = await bcrypt.hash(createUserDto.password, 12);
    const user = await this.userModel.create({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email,
      password: passwordHash,
      organizationId: new Types.ObjectId(organizationId),
      role: createUserDto.role ?? UserRole.Member,
    });

    // New users are immediately usable accounts, so preferences are created in
    // the same flow instead of waiting for the first login to backfill them.
    await this.preferencesModel.create({
      userId: user._id,
      theme: Theme.Light,
      tablePreferences: {
        visibleColumns: ['firstName', 'lastName', 'email', 'role'],
        defaultSort: 'lastName',
      },
    });

    return {
      _id: (user._id as Types.ObjectId).toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      organizationId: user.organizationId.toString(),
      role: user.role,
    };
  }
}
