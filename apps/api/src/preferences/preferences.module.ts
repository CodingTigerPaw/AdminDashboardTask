import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Preferences, PreferencesSchema } from './schemas/preferences.schema';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Preferences.name, schema: PreferencesSchema }])],
  controllers: [PreferencesController],
  providers: [PreferencesService, JwtAuthGuard],
  exports: [MongooseModule],
})
export class PreferencesModule {}
