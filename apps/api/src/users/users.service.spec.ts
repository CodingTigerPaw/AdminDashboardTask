import { ConflictException } from '@nestjs/common';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import {
  Preferences,
  Theme,
  UserTableColumn,
  UserTableSort,
} from '../preferences/schemas/preferences.schema';
import { UsersService } from './users.service';
import { User, UserRole } from './schemas/user.schema';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
}));

describe('UsersService', () => {
  const organizationId = new Types.ObjectId();
  const userId = new Types.ObjectId();
  const userModel = {
    create: jest.fn(),
    exists: jest.fn(),
  };
  const preferencesModel = {
    create: jest.fn(),
  };
  let service: UsersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UsersService(
      userModel as unknown as never,
      preferencesModel as unknown as never,
    );
    userModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null as never),
    });
    (bcrypt.hash as jest.MockedFunction<typeof bcrypt.hash>).mockResolvedValue(
      'hashed-password' as never,
    );
  });

  it('creates a member user and default preferences in the organization', async () => {
    userModel.create.mockResolvedValue({
      _id: userId,
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
      organizationId,
      role: UserRole.Member,
    } as never);

    const result = await service.createInOrganization(organizationId.toString(), {
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'JAN@EXAMPLE.COM',
      password: 'password123',
    });

    expect(userModel.exists).toHaveBeenCalledWith({ email: 'jan@example.com' });
    expect(bcrypt.hash).toHaveBeenCalledWith('password123', 12);
    expect(userModel.create).toHaveBeenCalledWith({
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
      password: 'hashed-password',
      organizationId,
      role: UserRole.Member,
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
    expect(result).toEqual({
      _id: userId.toString(),
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
      organizationId: organizationId.toString(),
      role: UserRole.Member,
    });
  });

  it('does not create user or preferences when email already exists', async () => {
    userModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: userId } as never),
    });

    await expect(
      service.createInOrganization(organizationId.toString(), {
        firstName: 'Jan',
        lastName: 'Kowalski',
        email: 'jan@example.com',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(userModel.create).not.toHaveBeenCalled();
    expect(preferencesModel.create).not.toHaveBeenCalled();
  });
});
