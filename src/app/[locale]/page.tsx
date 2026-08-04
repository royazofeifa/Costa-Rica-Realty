import Link from "next/link";
import { Filter, MapPin, Search } from "lucide-react";
import { Header } from "@/components/Header";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { PropertyCard } from "@/components/PropertyCard";
import { dictionaries, isLocale, type Locale } from "@/lib/locales";
import { listFeaturedProperties, listProperties } from "@/lib/db";
import { provinces, zones, zoneName } from "@/lib/catalog";
import { getExchangeRate } from "@/lib/exchange";

export const runtime = "nodejs";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ province?: string; zone?: string; type?: string }>;
};

export default async function LocaleHome({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : "es";
  const query = await searchParams;
  const dict = dictionaries[locale];
  const exchangeRate = await getExchangeRate();
  const selectedProvince = query.province ?? "";
  const selectedZone = query.zone ?? "";
  const selectedType = query.type ?? "";
  const [featured, properties, allActiveProperties] = await Promise.all([
    listFeaturedProperties(),
    listProperties({
      province: selectedProvince,
      zone: selectedZone,
      type: selectedType,
    }),
    listProperties(),
  ]);
  const provinceCounts = new Map<string, number>();
  const zoneCounts = new Map<string, number>();
  for (const property of allActiveProperties) {
    provinceCounts.set(property.province, (provinceCounts.get(property.province) ?? 0) + 1);
    zoneCounts.set(`${property.province}:${property.zone}`, (zoneCounts.get(`${property.province}:${property.zone}`) ?? 0) + 1);
  }
  const visibleZones = selectedProvince ? zones.filter((zone) => zone.province === selectedProvince) : zones;

  return (
    <div className="site-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Header locale={locale} />
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <p className="eyebrow">{dict.hero.eyebrow}</p>
            <h1>{dict.hero.title}</h1>
            <p>{dict.hero.body}</p>
            <div className="hero-actions">
              <a className="button-secondary" href="#properties">
                <Search size={18} /> {dict.hero.cta}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section filter-panel" id="properties">
        <form className="filter-grid">
          <div className="field">
            <label>
              <MapPin size={14} /> {dict.filters.province}
            </label>
            <select className="select" name="province" defaultValue={selectedProvince}>
              <option value="">{dict.filters.all}</option>
              {provinces.map((province) => (
                <option key={province.slug} value={province.slug}>
                  {province.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{dict.filters.zone}</label>
            <select className="select" name="zone" defaultValue={selectedZone}>
              <option value="">{dict.filters.all}</option>
              {visibleZones.map((zone) => (
                <option key={zone.slug} value={zone.slug}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{dict.filters.type}</label>
            <select className="select" name="type" defaultValue={selectedType}>
              <option value="">{dict.filters.all}</option>
              <option value="house">{dict.filters.house}</option>
              <option value="lot">{dict.filters.lot}</option>
              <option value="farm">{dict.filters.farm}</option>
            </select>
          </div>
          <div className="field">
            <label>
              <Filter size={14} /> {dict.filters.title}
            </label>
            <button className="button" type="submit">
              <Search size={17} /> {dict.filters.search}
            </button>
          </div>
        </form>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <p className="eyebrow">{dict.sections.featured}</p>
            <h2>{dict.sections.featured}</h2>
          </div>
          <p>{dict.sections.featuredBody}</p>
        </div>
        <FeaturedCarousel properties={featured} locale={locale} exchangeRate={exchangeRate} />
      </section>

      <section className="section" id="provinces">
        <div className="section-header">
          <div>
            <p className="eyebrow">{dict.sections.provinces}</p>
            <h2>{dict.sections.provinces}</h2>
          </div>
          <p>{dict.sections.provincesBody}</p>
        </div>
        <div className="province-grid">
          {provinces.map((province) => {
            const count = provinceCounts.get(province.slug) ?? 0;
            return (
              <Link className="province-chip" href={`/${locale}?province=${province.slug}#properties`} key={province.slug}>
                <strong>{province.name}</strong>
                <span>{count} propiedades</span>
              </Link>
            );
          })}
        </div>
      </section>

      {selectedProvince ? (
        <section className="section">
          <div className="section-header">
            <h2>{dict.sections.zones}</h2>
          </div>
          <div className="zone-grid">
            {visibleZones.map((zone) => (
              <Link
                className="zone-chip"
                href={`/${locale}?province=${selectedProvince}&zone=${zone.slug}#properties`}
                key={zone.slug}
              >
                <strong>{zone.name}</strong>
                <span>{zoneCounts.get(`${selectedProvince}:${zone.slug}`) ?? 0} propiedades</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="section-header">
          <div>
            <p className="eyebrow">{selectedZone ? zoneName(selectedZone) : dict.sections.results}</p>
            <h2>{dict.sections.results}</h2>
          </div>
          <p>{properties.length} propiedades</p>
        </div>
        {properties.length ? (
          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} locale={locale} exchangeRate={exchangeRate} />
            ))}
          </div>
        ) : (
          <div className="empty-state">No hay propiedades para este filtro.</div>
        )}
      </section>

      <footer className="footer">Costa Rica Realty - WhatsApp +506 8333 5665</footer>
    </div>
  );
}
