import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { JwtPayload } from "../auth/types/jwt-payload";
import { CreateUserDto } from "./dto/create-user.dto";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findByOrganization(@CurrentUser() user: JwtPayload) {
    // The organization scope always comes from the verified session, never from
    // user-controlled request input.
    return this.usersService.findByOrganizationId(user.organizationId);
  }

  @Post()
  @Roles("admin")
  @UseGuards(RolesGuard)
  create(
    @CurrentUser() user: JwtPayload,
    @Body() createUserDto: CreateUserDto,
  ) {
    return this.usersService.createInOrganization(
      user.organizationId,
      createUserDto,
    );
  }
}
