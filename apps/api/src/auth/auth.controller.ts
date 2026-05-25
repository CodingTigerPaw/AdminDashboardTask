import { Body, Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { authCookieName, getAuthCookieOptions } from './auth-cookie';
import { CurrentUser } from './decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtPayload } from './types/jwt-payload';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const auth = await this.authService.register(registerDto);
    // The token is returned as an HttpOnly cookie so browser JavaScript cannot
    // read it directly, while the SPA can still keep the session across reloads.
    response.cookie(authCookieName, auth.accessToken, getAuthCookieOptions());
    return { user: auth.user };
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const auth = await this.authService.login(loginDto);
    // Login uses the same cookie contract as registration to keep auth handling
    // consistent for every successful session creation path.
    response.cookie(authCookieName, auth.accessToken, getAuthCookieOptions());
    return { user: auth.user };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    // Logout is intentionally server-driven: clearing the cookie invalidates the
    // browser session state even though JWTs are otherwise stateless.
    response.clearCookie(authCookieName, getAuthCookieOptions());
    return { success: true };
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  profile(@CurrentUser() user: JwtPayload) {
    return this.authService.getProfile(user);
  }
}
