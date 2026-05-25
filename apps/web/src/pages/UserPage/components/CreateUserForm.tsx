import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { validationMessages } from "../../../forms/validationMessages";
import type { CreateUserInput } from "../../../types/users";

const createUserSchema = z.object({
  firstName: z.string().min(1, validationMessages.firstNameRequired).max(80),
  lastName: z.string().min(1, validationMessages.lastNameRequired).max(80),
  email: z.string().email(validationMessages.email),
  password: z.string().min(8, validationMessages.passwordMinLength).max(120),
  role: z.enum(["admin", "member"]).default("member"),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

type CreateUserFormProps = {
  onSubmit: (values: CreateUserInput) => Promise<void>;
};

export function CreateUserForm({ onSubmit }: CreateUserFormProps) {
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateUserFormValues>({
    defaultValues: { role: "member" },
    resolver: zodResolver(createUserSchema),
  });

  async function submit(values: CreateUserFormValues) {
    await onSubmit(values);
    reset({ role: "member" });
  }

  return (
    <form
      className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      onSubmit={(event) => void handleSubmit(submit)(event)}
    >
      <h2 className="text-xl font-bold">Dodaj użytkownika</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Imię" error={errors.firstName?.message}>
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            {...register("firstName")}
          />
        </Field>
        <Field label="Nazwisko" error={errors.lastName?.message}>
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            {...register("lastName")}
          />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            {...register("email")}
          />
        </Field>
        <Field label="Hasło" error={errors.password?.message}>
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            type="password"
            {...register("password")}
          />
        </Field>
        <Field label="Rola" error={errors.role?.message}>
          <select
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            {...register("role")}
          >
            <option value="member">member</option>
            <option value="admin">admin</option>
          </select>
        </Field>
      </div>
      <button
        className="w-fit rounded-md bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Tworzenie..." : "Dodaj użytkownika"}
      </button>
    </form>
  );
}

function Field({
  children,
  error,
  label,
}: {
  children: ReactNode;
  error?: string;
  label: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      {children}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </label>
  );
}
