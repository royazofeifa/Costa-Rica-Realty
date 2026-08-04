import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { PropertyForm } from "@/components/PropertyForm";
import { getPropertyById } from "@/lib/db";
import { dictionaries, isLocale, type Locale } from "@/lib/locales";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export default async function EditPropertyPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const resolvedParams = await params;
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : "es";
  await requireAdmin(locale);
  const dict = dictionaries[locale];
  const property = await getPropertyById(Number(resolvedParams.id));
  if (!property) notFound();
  return (
    <div className="site-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Header locale={locale} />
      <main className="admin-shell">
        <div className="admin-header">
          <h1>{dict.admin.editTitle}</h1>
          <Link className="button-ghost" href={`/${locale}/admin`}>
            {dict.admin.back}
          </Link>
        </div>
        <PropertyForm property={property} locale={locale} />
      </main>
    </div>
  );
}
