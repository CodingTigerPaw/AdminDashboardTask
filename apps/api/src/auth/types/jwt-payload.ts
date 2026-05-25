import { UserRole } from '../../users/schemas/user.schema';

export type JwtPayload = {
  userId: string;
  organizationId: string;
  role: UserRole;
};
