import { apiEndpoints } from "../api/endpoints";
import { apiRequest } from "../api/http";
import type { CreateUserInput, OrganizationUser } from "../types/users";

export const UserRepository = {
  getUsers() {
    return apiRequest<OrganizationUser[]>(apiEndpoints.users);
  },

  createUser(input: CreateUserInput) {
    return apiRequest<OrganizationUser>(apiEndpoints.users, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};
