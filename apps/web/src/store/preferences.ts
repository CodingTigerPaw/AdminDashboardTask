import { create } from "zustand";
import { PreferencesRepository } from "../repositories/preferencesRepository";
import { applyTheme } from "../theme/applyTheme";
import type { Preferences, PreferencesState } from "../types/preferences";

export const usePreferencesStore = create<PreferencesState>((set) => ({
  preferences: null,

  async loadPreferences() {
    const preferences = await PreferencesRepository.getPreferences();
    applyPreferences(preferences, set);
    return preferences;
  },

  async savePreferences(input) {
    const preferences = await PreferencesRepository.updatePreferences(input);
    applyPreferences(preferences, set);
    return preferences;
  },

  setPreferences(preferences) {
    applyPreferences(preferences, set);
  },

  clearPreferences() {
    applyTheme("light");
    set({ preferences: null });
  },
}));

function applyPreferences(
  preferences: Preferences,
  set: (state: Pick<PreferencesState, "preferences">) => void,
) {
  applyTheme(preferences.theme);
  set({ preferences });
}
