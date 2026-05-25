import type { UserRole } from './auth';

export type OrganizationUser = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  organizationId: string;
  role: UserRole;
};

export type UserTableColumnKey = Extract<
  keyof OrganizationUser,
  'firstName' | 'lastName' | 'email' | 'role'
>;

export const userTableColumns = [
  { label: 'Imię', value: 'firstName' },
  { label: 'Nazwisko', value: 'lastName' },
  { label: 'Email', value: 'email' },
  { label: 'Rola', value: 'role' },
] as const satisfies ReadonlyArray<{
  label: string;
  value: UserTableColumnKey;
}>;

export const userTableColumnKeys = userTableColumns.map(
  (column) => column.value,
) as [UserTableColumnKey, ...UserTableColumnKey[]];

export const userTableSortKeys = userTableColumnKeys.filter(
  (key) => key !== 'role',
) as [
  Exclude<UserTableColumnKey, 'role'>,
  ...Exclude<UserTableColumnKey, 'role'>[],
];

export function isUserTableSortKey(
  key: UserTableColumnKey,
): key is Exclude<UserTableColumnKey, 'role'> {
  return userTableSortKeys.includes(
    key as Exclude<UserTableColumnKey, 'role'>,
  );
}

type CreateUserFields = Pick<
  OrganizationUser,
  'firstName' | 'lastName' | 'email'
>;
type OptionalCreateUserFields = Partial<Pick<OrganizationUser, 'role'>>;

export type CreateUserInput = CreateUserFields &
  OptionalCreateUserFields & {
    password: string;
  };
