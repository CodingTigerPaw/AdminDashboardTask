import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type Role = 'admin' | 'member';

// Route handlers declare required roles close to the endpoint definition, while
// RolesGuard keeps the enforcement centralized.
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
