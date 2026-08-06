import Link from "next/link";
import { Sun } from "lucide-react";
import { signup } from "../auth/actions";

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function Register({ searchParams }: PageProps) {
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
        <h1 className="mt-8 text-2xl font-bold">Crea tu espacio</h1>
        <p className="mt-2 text-sm text-emerald-950/60">
          Empieza a recibir estudios solares cualificados.
        </p>

        {error && (
          <div className="mt-4 p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-200">
            {error}
          </div>
        )}

        <form className="mt-7 space-y-4">
          <label className="label block">
            Empresa
            <input name="company" className="field" placeholder="Solar Ejemplo S.L." required />
          </label>
          <label className="label block">
            Nombre
            <input name="name" className="field" placeholder="Tu nombre" required />
          </label>
          <label className="label block">
            Email
            <input name="email" className="field" type="email" placeholder="tu@empresa.com" required />
          </label>
          <label className="label block">
            Contraseña
            <input name="password" className="field" type="password" placeholder="Mínimo 8 caracteres" required />
          </label>
          <button formAction={signup} className="w-full rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white">
            Crear cuenta
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-emerald-950/60">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-emerald-700">
            Inicia sesión
          </Link>
        </p>
      </section>
    </main>
  );
}