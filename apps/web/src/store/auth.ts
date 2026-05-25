import { create } from "zustand";
import { apiEndpoints } from "../api/endpoints";
import { apiRequest } from "../api/http";
import { usePreferencesStore } from "./preferences";
import type {
  AuthState,
  ProfileResponse,
  AuthGetState,
  AuthSetState,
} from "../types/auth";

const createAuthStore = (set: AuthSetState, get: AuthGetState): AuthState => ({
  user: null,
  status: "idle",
  isAuthenticated: false,

  async initialize() {
    set({ status: "loading" });

    try {
      const [profile] = await Promise.all([
        apiRequest<ProfileResponse>(apiEndpoints.auth.profile),
        usePreferencesStore.getState().loadPreferences(),
      ]);
      set({
        user: profile.user,
        status: "authenticated",
        isAuthenticated: true,
      });
    } catch {
      usePreferencesStore.getState().clearPreferences();
      set({
        user: null,
        status: "unauthenticated",
        isAuthenticated: false,
      });
    }
  },

  async login(input) {
    set({ status: "loading" });

    try {
      await apiRequest<unknown>(apiEndpoints.auth.login, {
        method: "POST",
        body: JSON.stringify(input),
      });

      await get().initialize();
    } catch (error) {
      set({ status: "unauthenticated", isAuthenticated: false });
      throw error;
    }
  },

  async register(input) {
    set({ status: "loading" });

    try {
      await apiRequest<unknown>(apiEndpoints.auth.register, {
        method: "POST",
        body: JSON.stringify(input),
      });

      await get().initialize();
    } catch (error) {
      set({ status: "unauthenticated", isAuthenticated: false });
      throw error;
    }
  },

  async logout() {
    try {
      await apiRequest<{ success: boolean }>(apiEndpoints.auth.logout, {
        method: "POST",
      });
    } catch {
      // Frontend state should be cleared even if the cookie clear request fails.
    } finally {
      usePreferencesStore.getState().clearPreferences();
      set({
        user: null,
        status: "unauthenticated",
        isAuthenticated: false,
      });
    }
  },
});

export const useAuthStore = create<AuthState>(createAuthStore);
