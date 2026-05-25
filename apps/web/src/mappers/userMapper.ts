import type { AuthUser } from "../types/auth";
import type { OrganizationUser, UserTableColumnKey } from "../types/users";

export type DisplayUser = {
  fullName: string;
  email: string;
  role: AuthUser["role"];
  organizationName: string;
};

export function mapAuthUserToDisplayUser(user: AuthUser): DisplayUser {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");

  return {
    fullName,
    email: user.email,
    role: user.role,
    organizationName: user.organization.name,
  };
}

export type UserTableRow = Pick<OrganizationUser, UserTableColumnKey> & {
  id: string;
};

export function mapOrganizationUserToTableRow(
  user: OrganizationUser,
): UserTableRow {
  return {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}

export function mapOrganizationUsersToTableRows(
  users: OrganizationUser[],
): UserTableRow[] {
  return users.map(mapOrganizationUserToTableRow);
}
