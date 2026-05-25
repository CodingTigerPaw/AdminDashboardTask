import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import * as bcrypt from "bcrypt";
import { Model, Types } from "mongoose";
import { Organization } from "../organizations/schemas/organization.schema";
import { Preferences, Theme } from "../preferences/schemas/preferences.schema";
import { User, UserRole } from "../users/schemas/user.schema";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { JwtPayload } from "./types/jwt-payload";

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Organization.name)
    private readonly organizationModel: Model<Organization>,
    @InjectModel(Preferences.name)
    private readonly preferencesModel: Model<Preferences>,
    private readonly jwtService: JwtService,
  ) {}

  // Registration is the tenant bootstrap flow: the first user creates a new
  // organization and becomes its admin, so no organizationId is accepted from
  // the client.

  async register(registerDto: RegisterDto) {
    const email = registerDto.email.toLowerCase();
    const existingUser = await this.userModel.exists({ email }).exec();

    if (existingUser) {
      throw new ConflictException("Email is already registered.");
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 12);
    const organization = await this.organizationModel.create({
      name: registerDto.organizationName,
    });

    const user = await this.userModel.create({
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      email,
      password: passwordHash,
      organizationId: organization._id,
      role: UserRole.Admin,
    });

    // Preferences are created together with the account so the frontend can
    // rebuild the full authenticated UI state immediately after registration.
    await this.preferencesModel.create({
      userId: user._id,
      theme: Theme.Light,
      tablePreferences: {
        visibleColumns: ["firstName", "lastName", "email", "role"],
        defaultSort: "lastName",
      },
    });

    return this.createAuthResponse({
      userId: (user._id as Types.ObjectId).toString(),
      organizationId: (organization._id as Types.ObjectId).toString(),
      role: user.role,
    });
  }

  // Login intentionally returns the same Unauthorized response for missing
  // email and invalid password to avoid revealing which credential failed.
  async login(loginDto: LoginDto) {
    const user = await this.userModel
      .findOne({ email: loginDto.email.toLowerCase() })
      .exec();

    if (!user) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    return this.createAuthResponse({
      userId: (user._id as Types.ObjectId).toString(),
      organizationId: user.organizationId.toString(),
      role: user.role,
    });
  }

  // Profile data is resolved from the trusted JWT payload, not from request
  // parameters, so tenant and identity scope cannot be overridden by the client.
  async getProfile(payload: JwtPayload) {
    const user = await this.userModel
      .findById(payload.userId)
      .select("-password")
      .populate("organizationId", "name")
      .exec();

    if (!user) {
      throw new UnauthorizedException("Unauthorized.");
    }

    const organization = user.organizationId as unknown as Organization & {
      _id: Types.ObjectId;
    };

    return {
      user: {
        id: (user._id as Types.ObjectId).toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        organization: {
          id: organization._id.toString(),
          name: organization.name,
        },
      },
    };
  }

  // The JWT carries only the identity and authorization scope needed by guards.
  // User profile details are fetched separately to keep the token small and
  // avoid trusting stale display data.

  private createAuthResponse(payload: JwtPayload) {
    return {
      accessToken: this.jwtService.sign(payload),
      user: payload,
    };
  }
}
