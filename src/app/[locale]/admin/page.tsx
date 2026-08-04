import Link from "next/link";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Header } from "@/components/Header";
import { deletePropertyAction, logoutAction } from "@/app/actions";
import { listProperties } from "@/lib/db";
import { dictionaries, isLocale, type Locale } from "@/lib/locales";
import { formatPrice, provinceName, zoneName } from "@/lib/catalog";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const resolvedParams = await params;
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : "es";
  await requireAdmin(locale);
  const dict = dictionaries[locale];
  const properties = await listProperties({ includeInactive: true });

  return (
    <div className="site-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Header locale={locale} />
      <main className="admin-shell">
        <div className="admin-header">
          <div>
            <p className="eyebrow">CRM inmobiliario</p>
            <h1>{dict.admin.title}</h1>
          </div>
          <Link className="button" href={`/${locale}/admin/new`}>
            <Plus size={18} /> {dict.admin.add}
          </Link>
          <form action={logoutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button className="button-ghost" type="submit">
              Salir
            </button>
          </form>
        </div>
        <section className="admin-panel">
          <div className="admin-grid muted">
            <strong>Propiedad</strong>
            <strong>Ubicacion</strong>
            <strong>Precio</strong>
            <strong>Acciones</strong>
          </div>
          {properties.length ? (
            properties.map((property) => {
              const translation = property.translations[locale] ?? property.translations.es;
              return (
                <div className="admin-row" key={property.id}>
                  <div>
                    <strong>{translation.title}</strong>
                    <p className="muted">{property.status === "active" ? dict.labels.active : dict.labels.inactive}</p>
                  </div>
                  <div>
                    {provinceName(property.province)} / {zoneName(property.zone)}
                  </div>
                  <div>{formatPrice(property.price, "CRC", "es-CR")}</div>
                  <div className="row-actions">
                    <Link className="button-ghost" href={`/${locale}/admin/${property.id}/edit`}>
                      <Edit size={16} /> {dict.admin.edit}
                    </Link>
                    <form action={deletePropertyAction}>
                      <input type="hidden" name="id" value={property.id} />
                      <input type="hidden" name="locale" value={locale} />
                      <button className="button-danger" type="submit">
                        <Trash2 size={16} /> {dict.admin.delete}
                      </button>
                    </form>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state">{dict.admin.empty}</div>
          )}
        </section>
      </main>
    </div>
  );
}
