import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { Preferences } from './schemas/preferences.schema';

@Injectable()
export class PreferencesService {
  constructor(@InjectModel(Preferences.name) private readonly preferencesModel: Model<Preferences>) {}

  async findByUserId(userId: string) {
    // Missing preferences are treated as inconsistent account state rather than
    // silently creating defaults, because account creation should own that flow.
    const preferences = await this.preferencesModel.findOne({ userId: new Types.ObjectId(userId) }).lean().exec();

    if (!preferences) {
      throw new NotFoundException('Preferences not found.');
    }

    return preferences;
  }

  async updateByUserId(userId: string, updatePreferencesDto: UpdatePreferencesDto) {
    // runValidators keeps schema enum constraints active for updates, while
    // returning the updated document gives the frontend the persisted truth.
    const preferences = await this.preferencesModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $set: {
            theme: updatePreferencesDto.theme,
            tablePreferences: updatePreferencesDto.tablePreferences,
          },
        },
        { new: true, runValidators: true },
      )
      .lean()
      .exec();

    if (!preferences) {
      throw new NotFoundException('Preferences not found.');
    }

    return preferences;
  }
}
