import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/auth";
import { useUsers } from "./hooks/useUsers";

export function UsersPage() {
  const currentUser = useAuthStore((state) => state.user);
  const {
    error,
    isLoading,
    loadUsers,
    users,
    visibleColumns,
  } = useUsers();

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <header className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div>
          <Link
            className="text-sm font-semibold text-blue-700 dark:text-blue-300"
            to="/"
          >
            Wróć do dashboardu
          </Link>
          <h1 className="mt-3 text-3xl font-bold">Użytkownicy</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {currentUser?.organization.name}
          </p>
        </div>
        <button
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-700"
          onClick={() => void loadUsers()}
          type="button"
        >
          Odśwież
        </button>
      </header>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}
      <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-bold">Lista użytkowników</h2>
        {isLoading && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Ładowanie...
          </p>
        )}
        {!isLoading && users.length === 0 && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Brak użytkowników.
          </p>
        )}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                {visibleColumns.map((column) => (
                  <th key={column.value} className="py-3 pr-4 font-semibold">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((user) => (
                <tr key={user.id}>
                  {visibleColumns.map((column) => (
                    <td key={column.value} className="py-3 pr-4">
                      {user[column.value]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
