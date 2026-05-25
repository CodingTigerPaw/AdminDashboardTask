import { apiEndpoints } from "../api/endpoints";
import { apiRequest } from "../api/http";
import type { Preferences, UpdatePreferencesInput } from "../types/preferences";

export const PreferencesRepository = {
  getPreferences() {
    return apiRequest<Preferences>(apiEndpoints.preferences);
  },

  updatePreferences(input: UpdatePreferencesInput) {
    return apiRequest<Preferences>(apiEndpoints.preferences, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
};
