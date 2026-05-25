import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiEndpoints } from "../api/endpoints";
import { apiRequest } from "../api/http";
import { useAuthStore } from "./auth";
import { usePreferencesStore } from "./preferences";
import type { AuthUser, ProfileResponse } from "../types/auth";

vi.mock("../api/http", () => ({
  apiRequest: vi.fn(),
}));

const apiRequestMock = vi.mocked(apiRequest);
const loadPreferencesMock = vi.fn();
const clearPreferencesMock = vi.fn();

const user: AuthUser = {
  id: "user-1",
  firstName: "Anna",
  lastName: "Admin",
  email: "anna@example.com",
  role: "admin",
  organization: {
    id: "org-1",
    name: "Acme",
  },
};

const profile: ProfileResponse = {
  user,
};

describe("useAuthStore", () => {
  beforeEach(() => {
    apiRequestMock.mockReset();
    loadPreferencesMock.mockReset();
    clearPreferencesMock.mockReset();
    useAuthStore.setState({
      isAuthenticated: false,
      status: "idle",
      user: null,
    });
    usePreferencesStore.setState({
      loadPreferences: loadPreferencesMock,
      clearPreferences: clearPreferencesMock,
    });
  });

  it("loads profile and preferences while initializing a session", async () => {
    apiRequestMock.mockResolvedValue(profile);
    loadPreferencesMock.mockResolvedValue(undefined);

    await useAuthStore.getState().initialize();

    expect(apiRequestMock).toHaveBeenCalledWith(apiEndpoints.auth.profile);
    expect(loadPreferencesMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true,
      status: "authenticated",
      user,
    });
  });
});
