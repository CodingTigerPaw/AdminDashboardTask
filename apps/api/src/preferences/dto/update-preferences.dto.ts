import { Type } from 'class-transformer';
import { IsArray, IsDefined, IsEnum, IsObject, ValidateNested } from 'class-validator';
import { Theme, UserTableColumn, UserTableSort } from '../schemas/preferences.schema';

export class UpdateTablePreferencesDto {
  @IsArray()
  @IsEnum(UserTableColumn, { each: true })
  visibleColumns!: UserTableColumn[];

  @IsEnum(UserTableSort)
  defaultSort!: UserTableSort;
}

export class UpdatePreferencesDto {
  @IsEnum(Theme)
  theme!: Theme;

  @ValidateNested()
  @IsDefined()
  @IsObject()
  @Type(() => UpdateTablePreferencesDto)
  tablePreferences!: UpdateTablePreferencesDto;
}
