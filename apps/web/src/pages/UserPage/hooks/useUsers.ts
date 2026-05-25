import { useCallback, useEffect, useMemo, useState } from "react";
import {
  mapOrganizationUsersToTableRows,
  type UserTableRow,
} from "../../../mappers/userMapper";
import { UserRepository } from "../../../repositories/userRepository";
import { usePreferencesStore } from "../../../store/preferences";
import type { CreateUserInput } from "../../../types/users";
import { userTableColumnKeys, userTableColumns } from "../../../types/users";
import type { UserTableSortKey } from "../../../types/preferences";

export function useUsers() {
  const preferences = usePreferencesStore((state) => state.preferences);
  const [users, setUsers] = useState<UserTableRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const visibleColumns = useMemo(
    () =>
      getVisibleColumns(
        preferences?.tablePreferences.visibleColumns ??
          userTableColumnKeys,
      ),
    [preferences],
  );
  const sortedUsers = useMemo(
    () =>
      sortUsers(
        users,
        preferences?.tablePreferences.defaultSort ?? "lastName",
      ),
    [preferences, users],
  );

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await UserRepository.getUsers();
      setUsers(mapOrganizationUsersToTableRows(data));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Nie udało się pobrać użytkowników.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createUser = useCallback(
    async (values: CreateUserInput) => {
      setError(null);
      setSuccessMessage(null);

      try {
        await UserRepository.createUser(values);
        setSuccessMessage("Użytkownik został utworzony.");
        await loadUsers();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Nie udało się utworzyć użytkownika.",
        );
      }
    },
    [loadUsers],
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  return {
    createUser,
    error,
    isLoading,
    loadUsers,
    successMessage,
    visibleColumns,
    users: sortedUsers,
  };
}

function getVisibleColumns(visibleColumnKeys: string[]) {
  const visibleColumns = userTableColumns.filter((column) =>
    visibleColumnKeys.includes(column.value),
  );

  return visibleColumns.length > 0 ? visibleColumns : userTableColumns;
}

function sortUsers(users: UserTableRow[], sortKey: string) {
  const validSortKey = isSortableColumn(sortKey)
    ? sortKey
    : "lastName";

  return [...users].sort((firstUser, secondUser) =>
    String(firstUser[validSortKey]).localeCompare(
      String(secondUser[validSortKey]),
      "pl",
      { sensitivity: "base" },
    ),
  );
}

function isSortableColumn(sortKey: string): sortKey is UserTableSortKey {
  return sortKey === "firstName" || sortKey === "lastName" || sortKey === "email";
}
