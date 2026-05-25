import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiEndpoints } from "../api/endpoints";
import { apiRequest } from "../api/http";
import { usePreferencesStore } from "./preferences";
import type { Preferences } from "../types/preferences";

vi.mock("../api/http", () => ({
  apiRequest: vi.fn(),
}));

vi.mock("../theme/applyTheme", () => ({
  applyTheme: vi.fn(),
}));

const apiRequestMock = vi.mocked(apiRequest);

const preferences: Preferences = {
  _id: "preferences-1",
  userId: "user-1",
  theme: "dark",
  tablePreferences: {
    visibleColumns: ["firstName", "email"],
    defaultSort: "email",
  },
  updatedAt: "2026-05-25T08:00:00.000Z",
};

describe("usePreferencesStore", () => {
  beforeEach(() => {
    apiRequestMock.mockReset();
    usePreferencesStore.setState({ preferences: null });
  });

  it("loads current user preferences from API and stores them", async () => {
    apiRequestMock.mockResolvedValue(preferences);

    await usePreferencesStore.getState().loadPreferences();

    expect(apiRequestMock).toHaveBeenCalledWith(apiEndpoints.preferences);
    expect(usePreferencesStore.getState().preferences).toEqual(preferences);
  });
});
