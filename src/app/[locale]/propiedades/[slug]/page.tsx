import Link from "next/link";
import { notFound } from "next/navigation";
import { Bath, BedDouble, CheckCircle2, MapPin, MessageCircle, PlayCircle, Ruler } from "lucide-react";
import { Header } from "@/components/Header";
import { Gallery } from "@/components/Gallery";
import { PropertyCard } from "@/components/PropertyCard";
import { getPropertyBySlug, listProperties } from "@/lib/db";
import { dictionaries, isLocale, type Locale } from "@/lib/locales";
import { formatLocalizedPrice, getYouTubeEmbedUrl, provinceName, typeLabel, zoneName } from "@/lib/catalog";
import { getExchangeRate } from "@/lib/exchange";

export const runtime = "nodejs";

export default async function PropertyDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const resolvedParams = await params;
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : "es";
  const dict = dictionaries[locale];
  const exchangeRate = await getExchangeRate();
  const property = await getPropertyBySlug(resolvedParams.slug);
  if (!property) notFound();
  const translation = property.translations[locale] ?? property.translations.es;
  const youtubeEmbedUrl = getYouTubeEmbedUrl(property.youtubeUrl);
  const related = (await listProperties({ province: property.province }))
    .filter((item) => item.id !== property.id)
    .slice(0, 3);
  const whatsapp = `https://wa.me/50683335665?text=${encodeURIComponent(
    `Hola, quiero informacion sobre: ${translation.title}`,
  )}`;

  return (
    <div className="site-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Header locale={locale} />
      <main className="section property-detail">
        <div>
          <p className="eyebrow">
            {provinceName(property.province)} / {zoneName(property.zone)}
          </p>
          <h1>{translation.title}</h1>
          <p className="muted" style={{ margin: "14px 0 24px", lineHeight: 1.7 }}>
            {translation.description}
          </p>
          <Gallery images={property.images} title={translation.title} />
          {youtubeEmbedUrl ? (
            <section className="video-section" aria-label="Video de la propiedad">
              <div className="row-actions">
                <PlayCircle size={22} />
                <h2>Video</h2>
              </div>
              <iframe
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                src={youtubeEmbedUrl}
                title={`Video - ${translation.title}`}
              />
            </section>
          ) : null}
        </div>
        <aside className="property-summary">
          <div>
            <p className="price">{formatLocalizedPrice(property.price, locale, exchangeRate)}</p>
            <p className="muted">{typeLabel(property.type, dict)}</p>
          </div>
          <div className="meta">
            <span>
              <MapPin size={16} /> {provinceName(property.province)}
            </span>
            <span>
              <Ruler size={16} /> {property.areaM2.toLocaleString()} m2
            </span>
            {property.bedrooms ? (
              <span>
                <BedDouble size={16} /> {property.bedrooms} {dict.labels.bedrooms}
              </span>
            ) : null}
            {property.bathrooms ? (
              <span>
                <Bath size={16} /> {property.bathrooms} {dict.labels.bathrooms}
              </span>
            ) : null}
          </div>
          <a className="whatsapp-button" href={whatsapp}>
            <MessageCircle size={18} /> {dict.sections.contactSeller}
          </a>
          <div>
            <h3>{dict.sections.details}</h3>
            <ul className="feature-list" style={{ marginTop: 12 }}>
              {property.features.map((feature) => (
                <li key={feature}>
                  <CheckCircle2 size={18} color="#146c5b" /> {feature}
                </li>
              ))}
            </ul>
          </div>
          <Link className="button-ghost" href={`/${locale}?province=${property.province}#properties`}>
            Ver mas en {provinceName(property.province)}
          </Link>
        </aside>
      </main>
      {related.length ? (
        <section className="section">
          <div className="section-header">
            <h2>{dict.sections.results}</h2>
          </div>
          <div className="property-grid">
            {related.map((item) => (
              <PropertyCard key={item.id} property={item} locale={locale} exchangeRate={exchangeRate} />
            ))}
          </div>
        </section>
      ) : null}
      <footer className="footer">Costa Rica Realty - WhatsApp +506 8333 5665</footer>
    </div>
  );
}
