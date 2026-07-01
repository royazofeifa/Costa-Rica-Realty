import Link from "next/link";
import { BedDouble, Bath, MapPin, MessageCircle, Ruler } from "lucide-react";
import type { Locale } from "@/lib/locales";
import { dictionaries } from "@/lib/locales";
import { formatLocalizedPrice, provinceName, typeLabel, zoneName, type PropertyRecord } from "@/lib/catalog";

export function PropertyCard({
  property,
  locale,
  exchangeRate,
}: {
  property: PropertyRecord;
  locale: Locale;
  exchangeRate: number;
}) {
  const dict = dictionaries[locale];
  const translation = property.translations[locale] ?? property.translations.es;
  const whatsapp = `https://wa.me/50683335665?text=${encodeURIComponent(
    `Hola, quiero informacion sobre: ${translation.title}`,
  )}`;
  return (
    <article className="property-card">
      <Link href={`/${locale}/propiedades/${property.slug}`} className="property-image">
        <img src={property.coverImage} alt={translation.title} />
        <span className="badge-row">
          <span className="badge">{typeLabel(property.type, dict)}</span>
          {property.featured ? <span className="badge">{dict.labels.featured}</span> : null}
        </span>
      </Link>
      <div className="property-body">
        <div>
          <p className="price">{formatLocalizedPrice(property.price, locale, exchangeRate)}</p>
          <h3>{translation.title}</h3>
        </div>
        <p className="muted">{translation.summary}</p>
        <div className="meta">
          <span>
            <MapPin size={15} /> {provinceName(property.province)} / {zoneName(property.zone)}
          </span>
          <span>
            <Ruler size={15} /> {property.areaM2.toLocaleString()} m2
          </span>
          {property.bedrooms ? (
            <span>
              <BedDouble size={15} /> {property.bedrooms}
            </span>
          ) : null}
          {property.bathrooms ? (
            <span>
              <Bath size={15} /> {property.bathrooms}
            </span>
          ) : null}
        </div>
        <div className="card-actions">
          <Link className="button-ghost" href={`/${locale}/propiedades/${property.slug}`}>
            {dict.sections.details}
          </Link>
          <a className="whatsapp-button" href={whatsapp}>
            <MessageCircle size={17} /> WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
