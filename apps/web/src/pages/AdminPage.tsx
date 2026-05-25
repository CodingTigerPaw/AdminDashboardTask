import { Link } from "react-router-dom";
import { useAuthStore } from "../store/auth";
import { CreateUserForm } from "./UserPage/components/CreateUserForm";
import { useUsers } from "./UserPage/hooks/useUsers";

export function AdminPage() {
  const user = useAuthStore((state) => state.user);
  const { createUser, error, successMessage } = useUsers();

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8">
      <Link
        className="text-sm font-semibold text-blue-700 dark:text-blue-300"
        to="/"
      >
        Wróć do dashboardu
      </Link>
      <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase text-blue-700 dark:text-blue-300">
          {user?.organization.name}
        </p>
        <h1 className="mt-2 text-3xl font-bold">Panel admina</h1>
      </section>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          {successMessage}
        </p>
      )}

      <CreateUserForm onSubmit={createUser} />
    </main>
  );
}
