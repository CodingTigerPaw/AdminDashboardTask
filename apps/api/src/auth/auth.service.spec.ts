import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import { Organization } from '../organizations/schemas/organization.schema';
import {
  Preferences,
  Theme,
  UserTableColumn,
  UserTableSort,
} from '../preferences/schemas/preferences.schema';
import { User, UserRole } from '../users/schemas/user.schema';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

describe('AuthService', () => {
  const organizationId = new Types.ObjectId();
  const userId = new Types.ObjectId();
  const userModel = {
    create: jest.fn(),
    exists: jest.fn(),
    findOne: jest.fn(),
  };
  const organizationModel = {
    create: jest.fn(),
  };
  const preferencesModel = {
    create: jest.fn(),
  };
  const jwtService = {
    sign: jest.fn(),
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      userModel as unknown as never,
      organizationModel as unknown as never,
      preferencesModel as unknown as never,
      jwtService as unknown as JwtService,
    );
    userModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null as never),
    });
    organizationModel.create.mockResolvedValue({
      _id: organizationId,
      name: 'Acme',
    } as never);
    userModel.create.mockResolvedValue({
      _id: userId,
      firstName: 'Anna',
      lastName: 'Admin',
      email: 'anna@example.com',
      organizationId,
      role: UserRole.Admin,
    } as never);
    (bcrypt.hash as jest.MockedFunction<typeof bcrypt.hash>).mockResolvedValue(
      'hashed-password' as never,
    );
    jwtService.sign.mockReturnValue('jwt-token');
  });

  it('registers an admin, creates organization and default preferences', async () => {
    const result = await service.register({
      firstName: 'Anna',
      lastName: 'Admin',
      email: 'ANNA@EXAMPLE.COM',
      password: 'password123',
      organizationName: 'Acme',
    });

    expect(userModel.exists).toHaveBeenCalledWith({ email: 'anna@example.com' });
    expect(bcrypt.hash).toHaveBeenCalledWith('password123', 12);
    expect(organizationModel.create).toHaveBeenCalledWith({
      name: 'Acme',
    } satisfies Partial<Organization>);
    expect(userModel.create).toHaveBeenCalledWith({
      firstName: 'Anna',
      lastName: 'Admin',
      email: 'anna@example.com',
      password: 'hashed-password',
      organizationId,
      role: UserRole.Admin,
    });
    expect(preferencesModel.create).toHaveBeenCalledWith({
      userId,
      theme: Theme.Light,
      tablePreferences: {
        visibleColumns: [
          UserTableColumn.FirstName,
          UserTableColumn.LastName,
          UserTableColumn.Email,
          UserTableColumn.Role,
        ],
        defaultSort: UserTableSort.LastName,
      },
    } satisfies Partial<Preferences>);
    expect(jwtService.sign).toHaveBeenCalledWith({
      userId: userId.toString(),
      organizationId: organizationId.toString(),
      role: UserRole.Admin,
    });
    expect(result).toEqual({
      accessToken: 'jwt-token',
      user: {
        userId: userId.toString(),
        organizationId: organizationId.toString(),
        role: UserRole.Admin,
      },
    });
  });

  it('does not create organization, user or preferences when email already exists', async () => {
    userModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: userId } as never),
    });

    await expect(
      service.register({
        firstName: 'Anna',
        lastName: 'Admin',
        email: 'anna@example.com',
        password: 'password123',
        organizationName: 'Acme',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(organizationModel.create).not.toHaveBeenCalled();
    expect(userModel.create).not.toHaveBeenCalled();
    expect(preferencesModel.create).not.toHaveBeenCalled();
    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('logs in a user and returns a signed JWT payload', async () => {
    userModel.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: userId,
        email: 'anna@example.com',
        password: 'hashed-password',
        organizationId,
        role: UserRole.Admin,
      } as never),
    });
    (bcrypt.compare as jest.MockedFunction<typeof bcrypt.compare>).mockResolvedValue(
      true as never,
    );

    const result = await service.login({
      email: 'ANNA@EXAMPLE.COM',
      password: 'password123',
    });

    expect(userModel.findOne).toHaveBeenCalledWith({
      email: 'anna@example.com',
    });
    expect(bcrypt.compare).toHaveBeenCalledWith(
      'password123',
      'hashed-password',
    );
    expect(jwtService.sign).toHaveBeenCalledWith({
      userId: userId.toString(),
      organizationId: organizationId.toString(),
      role: UserRole.Admin,
    });
    expect(result.accessToken).toBe('jwt-token');
  });

  it('throws unauthorized for invalid login credentials', async () => {
    userModel.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: userId,
        email: 'anna@example.com',
        password: 'hashed-password',
        organizationId,
        role: UserRole.Admin,
      } as never),
    });
    (bcrypt.compare as jest.MockedFunction<typeof bcrypt.compare>).mockResolvedValue(
      false as never,
    );

    await expect(
      service.login({
        email: 'anna@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(jwtService.sign).not.toHaveBeenCalled();
  });
});
