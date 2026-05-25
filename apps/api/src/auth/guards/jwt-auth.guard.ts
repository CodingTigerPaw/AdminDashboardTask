import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { authCookieName } from "../auth-cookie";
import { AuthenticatedRequest } from "../types/authenticated-request";
import { JwtPayload } from "../types/jwt-payload";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException("Unauthorized.");
    }

    try {
      request.user = this.jwtService.verify<JwtPayload>(token);
      return true;
    } catch {
      throw new UnauthorizedException("Unauthorized.");
    }
  }

  private extractToken(request: AuthenticatedRequest) {
    // The guard only accepts the HttpOnly cookie transport chosen for this app.
    // Supporting multiple token locations would make the auth surface larger.
    return request.cookies?.[authCookieName];
  }
}
