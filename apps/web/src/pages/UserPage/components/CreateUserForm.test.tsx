import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CreateUserForm } from "./CreateUserForm";

const createUserMock = vi.fn();

describe("CreateUserForm", () => {
  beforeEach(() => {
    createUserMock.mockReset();
    createUserMock.mockResolvedValue(undefined);
  });

  it("submits a new organization user with member role by default", async () => {
    const user = userEvent.setup();

    render(<CreateUserForm onSubmit={createUserMock} />);

    await user.type(screen.getByLabelText("Imię"), "Jan");
    await user.type(screen.getByLabelText("Nazwisko"), "Kowalski");
    await user.type(screen.getByLabelText("Email"), "jan@example.com");
    await user.type(screen.getByLabelText("Hasło"), "password123");
    await user.click(
      screen.getByRole("button", { name: "Dodaj użytkownika" }),
    );

    await waitFor(() => {
      expect(createUserMock).toHaveBeenCalledWith({
        firstName: "Jan",
        lastName: "Kowalski",
        email: "jan@example.com",
        password: "password123",
        role: "member",
      });
    });
  });
});
