import Link from "next/link";
import { Sun } from "lucide-react";
import { login } from "../auth/actions";

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function Login({ searchParams }: PageProps) {
  const { error } = await searchParams;

  return (
    <main className="grid min-h-screen place-items-center bg-emerald-50 p-6">
      <section className="card w-full max-w-md p-8">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-solar">
            <Sun size={19} />
          </span>
          SolarLead AI
        </Link>
        <h1 className="mt-8 text-2xl font-bold">Bienvenido de nuevo</h1>
        <p className="mt-2 text-sm text-emerald-950/60">
          Accede al panel de tu empresa instaladora.
        </p>

        {error && (
          <div className="mt-4 p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-200">
            {error}
          </div>
        )}

        <form className="mt-7">
          <label className="label">
            Email
            <input name="email" className="field" type="email" placeholder="tu@empresa.com" required />
          </label>
          <label className="label mt-4 block">
            Contraseña
            <input name="password" className="field" type="password" placeholder="••••••••" required />
          </label>
          <div className="mt-3 text-right">
            <a className="text-sm font-semibold text-emerald-700 cursor-pointer">
              ¿Has olvidado tu contraseña?
            </a>
          </div>
          <button formAction={login} className="mt-6 w-full rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white">
            Iniciar sesión
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-emerald-950/60">
          ¿Aún no tienes cuenta?{" "}
          <Link href="/register" className="font-semibold text-emerald-700">
            Crear empresa
          </Link>
        </p>
      </section>
    </main>
  );
}