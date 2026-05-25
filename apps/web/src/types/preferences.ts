import type { UserTableColumnKey } from './users';

export type Theme = "light" | "dark";
export type UserTableSortKey = Exclude<UserTableColumnKey, "role">;

export type TablePreferences = {
  visibleColumns: UserTableColumnKey[];
  defaultSort: UserTableSortKey;
};

export type Preferences = {
  _id: string;
  userId: string;
  theme: Theme;
  tablePreferences: TablePreferences;
  updatedAt: string;
};

export type UpdatePreferencesInput = Pick<
  Preferences,
  "theme" | "tablePreferences"
>;

export type PreferencesState = {
  preferences: Preferences | null;
  loadPreferences: () => Promise<Preferences>;
  savePreferences: (input: UpdatePreferencesInput) => Promise<Preferences>;
  setPreferences: (preferences: Preferences) => void;
  clearPreferences: () => void;
};
