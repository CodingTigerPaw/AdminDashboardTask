import { Body, Controller, Get, Put, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { JwtPayload } from "../auth/types/jwt-payload";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto";
import { PreferencesService } from "./preferences.service";

@Controller("preferences")
@UseGuards(JwtAuthGuard)
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get()
  findMine(@CurrentUser() user: JwtPayload) {
    return this.preferencesService.findByUserId(user.userId);
  }

  @Put()
  updateMine(
    @CurrentUser() user: JwtPayload,
    @Body() updatePreferencesDto: UpdatePreferencesDto,
  ) {
    return this.preferencesService.updateByUserId(
      user.userId,
      updatePreferencesDto,
    );
  }
}
