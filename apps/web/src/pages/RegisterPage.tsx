import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { validationMessages } from '../forms/validationMessages';
import { useAuthStore } from '../store/auth';

const registerSchema = z.object({
  firstName: z.string().min(1, validationMessages.firstNameRequired).max(80),
  lastName: z.string().min(1, validationMessages.lastNameRequired).max(80),
  organizationName: z
    .string()
    .min(1, validationMessages.organizationNameRequired)
    .max(160),
  email: z.string().email(validationMessages.email),
  password: z.string().min(8, validationMessages.passwordMinLength).max(120),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerAccount, isAuthenticated } = useAuthStore();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(values: RegisterForm) {
    setFormError(null);

    try {
      await registerAccount(values);
      navigate('/');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Nie udało się utworzyć konta.');
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <form
        className="grid w-full max-w-lg gap-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <div>
          <p className="text-sm font-semibold uppercase text-blue-700 dark:text-blue-300">Nowa organizacja</p>
          <h1 className="mt-2 text-2xl font-bold">Rejestracja administratora</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Imię" error={errors.firstName?.message}>
            <input className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950" {...register('firstName')} />
          </Field>
          <Field label="Nazwisko" error={errors.lastName?.message}>
            <input className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950" {...register('lastName')} />
          </Field>
        </div>

        <Field label="Organizacja" error={errors.organizationName?.message}>
          <input className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950" {...register('organizationName')} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950" {...register('email')} />
        </Field>
        <Field label="Hasło" error={errors.password?.message}>
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            type="password"
            {...register('password')}
          />
        </Field>

        {formError && <p className="text-sm font-semibold text-red-600">{formError}</p>}

        <button className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Tworzenie...' : 'Utwórz konto'}
        </button>

        <Link className="text-sm font-semibold text-blue-700 dark:text-blue-300" to="/login">
          Mam już konto
        </Link>
      </form>
    </main>
  );
}

function Field({ children, error, label }: { children: ReactNode; error?: string; label: string }) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      {children}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </label>
  );
}
