import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { loginAction } from "@/app/actions";
import { Header } from "@/components/Header";
import { isLocale, type Locale } from "@/lib/locales";
import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";

export const runtime = "nodejs";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : "es";
  if (await isAdminAuthenticated()) redirect(`/${locale}/admin`);

  return (
    <div className="site-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Header locale={locale} />
      <main className="admin-shell login-shell">
        <form action={loginAction} className="admin-panel login-panel">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <p className="eyebrow">Acceso privado</p>
            <h1>Panel administrativo</h1>
            <p className="muted">Solo usuarios autorizados pueden crear, editar o eliminar propiedades.</p>
          </div>
          {resolvedSearch.error ? <p className="login-error">Usuario o clave incorrectos.</p> : null}
          <div className="field">
            <label>Usuario</label>
            <input className="input" name="username" autoComplete="username" required />
          </div>
          <div className="field">
            <label>Clave</label>
            <input className="input" name="password" type="password" autoComplete="current-password" required />
          </div>
          <button className="button" type="submit">
            <LockKeyhole size={18} /> Entrar
          </button>
          <Link className="button-ghost" href={`/${locale}`}>
            Volver al sitio
          </Link>
        </form>
      </main>
    </div>
  );
}
