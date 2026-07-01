import Link from "next/link";
import { Header } from "@/components/Header";
import { PropertyForm } from "@/components/PropertyForm";
import { dictionaries, isLocale, type Locale } from "@/lib/locales";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export default async function NewPropertyPage({ params }: { params: Promise<{ locale: string }> }) {
  const resolvedParams = await params;
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : "es";
  await requireAdmin(locale);
  const dict = dictionaries[locale];
  return (
    <div className="site-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Header locale={locale} />
      <main className="admin-shell">
        <div className="admin-header">
          <h1>{dict.admin.newTitle}</h1>
          <Link className="button-ghost" href={`/${locale}/admin`}>
            {dict.admin.back}
          </Link>
        </div>
        <PropertyForm locale={locale} />
      </main>
    </div>
  );
}
