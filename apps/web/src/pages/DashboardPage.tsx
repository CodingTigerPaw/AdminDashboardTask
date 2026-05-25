import { Link } from "react-router-dom";
import { mapAuthUserToDisplayUser } from "../mappers/userMapper";
import { useAuthStore } from "../store/auth";
import { PreferencesPanel } from "./Dashboard/components/PreferencesPanel";

export function DashboardPage() {
  const { logout, user } = useAuthStore();
  const displayUser = user ? mapAuthUserToDisplayUser(user) : null;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <header className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase text-blue-700 dark:text-blue-300">
            {displayUser?.organizationName}
          </p>
          <h1 className="mt-2 text-3xl font-bold">Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-700"
            to="/users"
          >
            Użytkownicy
          </Link>
          {user?.role === "admin" && (
            <Link
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-700"
              to="/admin"
            >
              Panel admina
            </Link>
          )}
          <button
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-950"
            onClick={logout}
            type="button"
          >
            Wyloguj
          </button>
        </div>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-sm font-semibold uppercase text-slate-500 dark:text-slate-400">
            Zalogowany użytkownik
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            {displayUser?.fullName || "Użytkownik"}
          </h2>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Email
            </dt>
            <dd className="mt-2 break-words text-sm font-semibold">
              {displayUser?.email ?? "-"}
            </dd>
          </div>
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Rola
            </dt>
            <dd className="mt-2 text-sm font-semibold">
              {displayUser?.role ?? "-"}
            </dd>
          </div>
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Organizacja
            </dt>
            <dd className="mt-2 text-sm font-semibold">
              {displayUser?.organizationName ?? "-"}
            </dd>
          </div>
        </dl>
      </section>

      <PreferencesPanel />
    </main>
  );
}
