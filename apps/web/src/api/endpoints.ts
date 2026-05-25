export const apiEndpoints = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    profile: "/auth/profile",
    register: "/auth/register",
  },
  preferences: "/preferences",
  users: "/users",
} as const;
