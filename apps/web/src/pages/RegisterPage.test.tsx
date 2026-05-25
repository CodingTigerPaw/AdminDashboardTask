import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RegisterPage } from "./RegisterPage";

const registerMock = vi.fn();

vi.mock("../store/auth", () => ({
  useAuthStore: () => ({
    isAuthenticated: false,
    register: registerMock,
  }),
}));

describe("RegisterPage", () => {
  beforeEach(() => {
    registerMock.mockReset();
    registerMock.mockResolvedValue(undefined);
  });

  it("submits a new organization admin registration", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Imię"), "Anna");
    await user.type(screen.getByLabelText("Nazwisko"), "Nowak");
    await user.type(screen.getByLabelText("Organizacja"), "Acme");
    await user.type(screen.getByLabelText("Email"), "anna@example.com");
    await user.type(screen.getByLabelText("Hasło"), "password123");
    await user.click(screen.getByRole("button", { name: "Utwórz konto" }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        firstName: "Anna",
        lastName: "Nowak",
        organizationName: "Acme",
        email: "anna@example.com",
        password: "password123",
      });
    });
  });
});
