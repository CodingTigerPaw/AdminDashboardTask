import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { validationMessages } from '../forms/validationMessages';
import { useAuthStore } from '../store/auth';

const loginSchema = z.object({
  email: z.string().email(validationMessages.email),
  password: z.string().min(8, validationMessages.passwordMinLength),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(values: LoginForm) {
    setFormError(null);

    try {
      await login(values);
      navigate('/');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Nie udało się zalogować.');
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <form
        className="grid w-full max-w-md gap-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <div>
          <p className="text-sm font-semibold uppercase text-blue-700 dark:text-blue-300">Dashboard</p>
          <h1 className="mt-2 text-2xl font-bold">Logowanie</h1>
        </div>

        <label className="grid gap-2 text-sm font-semibold">
          Email
          <input className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950" {...register('email')} />
          {errors.email && <span className="text-sm text-red-600">{errors.email.message}</span>}
        </label>

        <label className="grid gap-2 text-sm font-semibold">
          Hasło
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            type="password"
            {...register('password')}
          />
          {errors.password && <span className="text-sm text-red-600">{errors.password.message}</span>}
        </label>

        {formError && <p className="text-sm font-semibold text-red-600">{formError}</p>}

        <button className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Logowanie...' : 'Zaloguj'}
        </button>

        <Link className="text-sm font-semibold text-blue-700 dark:text-blue-300" to="/register">
          Utwórz konto organizacji
        </Link>
      </form>
    </main>
  );
}
