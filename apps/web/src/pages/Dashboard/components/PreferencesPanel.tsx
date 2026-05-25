import { usePreferencesForm } from "../hooks/usePreferencesForm";
import { isUserTableSortKey, userTableColumns } from "../../../types/users";

export function PreferencesPanel() {
  const {
    errors,
    handleSubmit,
    isDirty,
    isLoading,
    isSubmitting,
    lastSavedAt,
    loadError,
    register,
    resetToSavedValues,
    savePreferences,
  } = usePreferencesForm();

  if (isLoading) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
          Ładowanie preferencji...
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
        {loadError}
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-xl font-bold">Preferencje</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ostatnia zmiana: {formatLastSavedAt(lastSavedAt)}
          </p>
        </div>
      </div>

      <form
        className="grid gap-5"
        onSubmit={(event) => void handleSubmit(savePreferences)(event)}
      >
        <label className="grid gap-2 text-sm font-semibold">
          Motyw
          <select
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            {...register("theme")}
          >
            <option value="light">light</option>
            <option value="dark">dark</option>
          </select>
          {errors.theme && (
            <span className="text-sm text-red-600">{errors.theme.message}</span>
          )}
        </label>

        <fieldset className="grid gap-3">
          <legend className="text-sm font-semibold">Widoczne kolumny</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {userTableColumns.map((column) => (
              <label
                className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm dark:border-slate-800"
                key={column.value}
              >
                <input
                  className="h-4 w-4"
                  type="checkbox"
                  value={column.value}
                  {...register("tablePreferences.visibleColumns")}
                />
                {column.label}
              </label>
            ))}
          </div>
          {errors.tablePreferences?.visibleColumns && (
            <span className="text-sm text-red-600">
              {errors.tablePreferences.visibleColumns.message}
            </span>
          )}
        </fieldset>

        <label className="grid gap-2 text-sm font-semibold">
          Domyślne sortowanie
          <select
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            {...register("tablePreferences.defaultSort")}
          >
            {userTableColumns
              .filter((column) => isUserTableSortKey(column.value))
              .map((column) => (
                <option key={column.value} value={column.value}>
                  {column.label}
                </option>
              ))}
          </select>
          {errors.tablePreferences?.defaultSort && (
            <span className="text-sm text-red-600">
              {errors.tablePreferences.defaultSort.message}
            </span>
          )}
        </label>

        {errors.root && (
          <p className="text-sm font-semibold text-red-600">
            {errors.root.message}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
            disabled={!isDirty || isSubmitting}
            type="submit"
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
            )}
            {isSubmitting ? "Zapisywanie..." : "Save"}
          </button>
          <button
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:text-slate-400 dark:border-slate-700"
            disabled={!isDirty || isSubmitting}
            onClick={resetToSavedValues}
            type="button"
          >
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}

function formatLastSavedAt(value: string | null) {
  if (!value) {
    return "never";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
