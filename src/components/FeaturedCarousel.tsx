"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/locales";
import { dictionaries } from "@/lib/locales";
import { formatLocalizedPrice, provinceName, type PropertyRecord, zoneName } from "@/lib/catalog";

export function FeaturedCarousel({
  properties,
  locale,
  exchangeRate,
}: {
  properties: PropertyRecord[];
  locale: Locale;
  exchangeRate: number;
}) {
  const [index, setIndex] = useState(0);
  const dict = dictionaries[locale];
  const total = properties.length;
  const property = properties[index];
  const translation = property?.translations[locale] ?? property?.translations.es;

  useEffect(() => {
    if (total <= 1) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % total), 5000);
    return () => window.clearInterval(timer);
  }, [total]);

  const controls = useMemo(
    () => ({
      previous: () => setIndex((current) => (current - 1 + total) % total),
      next: () => setIndex((current) => (current + 1) % total),
    }),
    [total],
  );

  if (!property || !translation) return null;

  return (
    <div className="carousel">
      <div className="carousel-media">
        <img className="carousel-image" src={property.coverImage} alt={translation.title} />
      </div>
      <div className="carousel-copy">
        <p className="eyebrow">
          {provinceName(property.province)} / {zoneName(property.zone)}
        </p>
        <div>
          <p className="price">{formatLocalizedPrice(property.price, locale, exchangeRate)}</p>
          <h2>{translation.title}</h2>
        </div>
        <p>{translation.summary}</p>
        <div className="row-actions">
          <Link className="button-secondary" href={`/${locale}/propiedades/${property.slug}`}>
            {dict.sections.details}
          </Link>
          <div className="carousel-controls">
            <button className="icon-button" onClick={controls.previous} aria-label="Previous property">
              <ChevronLeft size={20} />
            </button>
            <button className="icon-button" onClick={controls.next} aria-label="Next property">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
