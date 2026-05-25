import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminRoute } from "./AdminRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import type { AuthState, AuthUser } from "../types/auth";

const authStoreMock = vi.hoisted(() => ({
  state: {
    isAuthenticated: false,
    status: "unauthenticated",
    user: null,
  } as Pick<AuthState, "isAuthenticated" | "status" | "user">,
}));

vi.mock("../store/auth", () => ({
  useAuthStore: () => authStoreMock.state,
}));

const adminUser: AuthUser = {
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

const memberUser: AuthUser = {
  ...adminUser,
  id: "user-2",
  email: "member@example.com",
  role: "member",
};

describe("ProtectedRoute", () => {
  beforeEach(() => {
    setAuthState({
      isAuthenticated: false,
      status: "unauthenticated",
      user: null,
    });
  });

  it("shows loading state while session is being restored", () => {
    setAuthState({ status: "loading" });

    renderProtectedRoute();

    expect(screen.getByText("Ładowanie sesji...")).toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", () => {
    renderProtectedRoute();

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("renders protected content for authenticated users", () => {
    setAuthState({
      isAuthenticated: true,
      status: "authenticated",
      user: memberUser,
    });

    renderProtectedRoute();

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });
});

describe("AdminRoute", () => {
  beforeEach(() => {
    setAuthState({
      isAuthenticated: false,
      status: "unauthenticated",
      user: null,
    });
  });

  it("shows loading state while session is being restored", () => {
    setAuthState({ status: "idle" });

    renderAdminRoute();

    expect(screen.getByText("Ładowanie sesji...")).toBeInTheDocument();
  });

  it("redirects authenticated members to login", () => {
    setAuthState({
      isAuthenticated: true,
      status: "authenticated",
      user: memberUser,
    });

    renderAdminRoute();

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Admin content")).not.toBeInTheDocument();
  });

  it("renders admin content for authenticated admins", () => {
    setAuthState({
      isAuthenticated: true,
      status: "authenticated",
      user: adminUser,
    });

    renderAdminRoute();

    expect(screen.getByText("Admin content")).toBeInTheDocument();
  });
});

function setAuthState(
  state: Partial<Pick<AuthState, "isAuthenticated" | "status" | "user">>,
) {
  authStoreMock.state = {
    ...authStoreMock.state,
    ...state,
  };
}

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/protected" element={<div>Protected content</div>} />
        </Route>
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderAdminRoute() {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<div>Admin content</div>} />
        </Route>
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}
