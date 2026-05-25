import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import {
  useForm,
  type FieldPath,
  type UseFormSetError,
} from "react-hook-form";
import { z } from "zod";
import { ApiError } from "../../../api/http";
import type { ApiFieldError } from "../../../api/types";
import { usePreferencesStore } from "../../../store/preferences";
import type { Preferences } from "../../../types/preferences";
import {
  userTableColumnKeys,
  userTableSortKeys,
} from "../../../types/users";

const preferencesSchema = z.object({
  theme: z.enum(["light", "dark"]),
  tablePreferences: z.object({
    visibleColumns: z
      .array(z.enum(userTableColumnKeys))
      .min(1, "Wybierz przynajmniej jedną kolumnę."),
    defaultSort: z.enum(userTableSortKeys),
  }),
});

export type PreferencesForm = z.infer<typeof preferencesSchema>;

const emptyPreferences: PreferencesForm = {
  theme: "light",
  tablePreferences: {
    visibleColumns: [],
    defaultSort: "lastName",
  },
};

export function usePreferencesForm() {
  const cachedPreferences = usePreferencesStore((state) => state.preferences);
  const saveCachedPreferences = usePreferencesStore(
    (state) => state.savePreferences,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [savedValues, setSavedValues] =
    useState<PreferencesForm>(emptyPreferences);
  const {
    formState: { errors, isDirty, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<PreferencesForm>({
    defaultValues: emptyPreferences,
    resolver: zodResolver(preferencesSchema),
  });

  useEffect(() => {
    if (!cachedPreferences) {
      setLoadError("Nie udało się pobrać preferencji.");
      setIsLoading(false);
      return;
    }

    const formValues = toFormValues(cachedPreferences);
    setLoadError(null);
    setSavedValues(formValues);
    reset(formValues);
    setLastSavedAt(cachedPreferences.updatedAt);
    setIsLoading(false);
  }, [cachedPreferences, reset]);

  async function savePreferences(values: PreferencesForm) {
    try {
      const updatedPreferences = await saveCachedPreferences(values);
      const formValues = toFormValues(updatedPreferences);
      setSavedValues(formValues);
      reset(formValues);
      setLastSavedAt(updatedPreferences.updatedAt);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        mapValidationErrors(error, setError);
        return;
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Nie udało się zapisać preferencji.",
      });
    }
  }

  return {
    errors,
    handleSubmit,
    isDirty,
    isLoading,
    isSubmitting,
    lastSavedAt,
    loadError,
    register,
    resetToSavedValues: () => reset(savedValues),
    savePreferences,
  };
}

function toFormValues(preferences: Preferences): PreferencesForm {
  return {
    theme: preferences.theme,
    tablePreferences: {
      visibleColumns: preferences.tablePreferences.visibleColumns,
      defaultSort: preferences.tablePreferences.defaultSort,
    },
  };
}

function mapValidationErrors(
  error: ApiError,
  setError: UseFormSetError<PreferencesForm>,
) {
  for (const fieldError of error.fields) {
    const field = toPreferencesFieldPath(fieldError);

    if (field) {
      setError(field, { message: fieldError.message });
      continue;
    }

    setError("root", { message: fieldError.message });
  }
}

function toPreferencesFieldPath(
  fieldError: ApiFieldError,
): FieldPath<PreferencesForm> | null {
  const supportedFields: FieldPath<PreferencesForm>[] = [
    "theme",
    "tablePreferences",
    "tablePreferences.visibleColumns",
    "tablePreferences.defaultSort",
  ];

  if (
    supportedFields.includes(fieldError.field as FieldPath<PreferencesForm>)
  ) {
    return fieldError.field as FieldPath<PreferencesForm>;
  }

  return null;
}
