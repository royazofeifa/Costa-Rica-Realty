import type { Locale } from "./locales";

export type PropertyType = "house" | "lot" | "farm";
export type PropertyStatus = "active" | "inactive";

export type Province = {
  slug: string;
  name: string;
};

export type Zone = {
  slug: string;
  name: string;
  province: string;
};

export type PropertyTranslation = {
  title: string;
  summary: string;
  description: string;
};

export type PropertyRecord = {
  id: number;
  slug: string;
  province: string;
  zone: string;
  type: PropertyType;
  price: number;
  currency: string;
  areaM2: number;
  bedrooms: number;
  bathrooms: number;
  status: PropertyStatus;
  featured: boolean;
  coverImage: string;
  images: string[];
  youtubeUrl: string;
  features: string[];
  translations: Record<Locale, PropertyTranslation>;
  createdAt: string;
  updatedAt: string;
};

export type PropertyInput = Omit<PropertyRecord, "id" | "createdAt" | "updatedAt"> & {
  id?: number;
};

export const provinces: Province[] = [
  { slug: "san-jose", name: "San Jose" },
  { slug: "alajuela", name: "Alajuela" },
  { slug: "cartago", name: "Cartago" },
  { slug: "heredia", name: "Heredia" },
  { slug: "guanacaste", name: "Guanacaste" },
  { slug: "puntarenas", name: "Puntarenas" },
  { slug: "limon", name: "Limon" },
];

export const zones: Zone[] = [
  { province: "san-jose", slug: "valle-central", name: "Valle Central" },
  { province: "san-jose", slug: "escazu-santa-ana", name: "Escazu / Santa Ana" },
  { province: "alajuela", slug: "occidente", name: "Occidente" },
  { province: "alajuela", slug: "norte", name: "Zona Norte" },
  { province: "cartago", slug: "valle-de-orosi", name: "Valle de Orosi" },
  { province: "cartago", slug: "centro", name: "Centro" },
  { province: "heredia", slug: "montana", name: "Montana" },
  { province: "heredia", slug: "ciudad", name: "Ciudad" },
  { province: "guanacaste", slug: "playas-del-norte", name: "Playas del Norte" },
  { province: "guanacaste", slug: "nicoya", name: "Peninsula de Nicoya" },
  { province: "puntarenas", slug: "zona-sur", name: "Zona Sur" },
  { province: "puntarenas", slug: "pacifico-central", name: "Pacifico Central" },
  { province: "puntarenas", slug: "zona-norte", name: "Zona Norte" },
  { province: "limon", slug: "caribe-sur", name: "Caribe Sur" },
  { province: "limon", slug: "caribe-norte", name: "Caribe Norte" },
];

export function formatPrice(price: number, currency: string, locale = "es-CR") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatLocalizedPrice(priceCrc: number, locale: Locale, crcPerUsd: number) {
  if (locale === "es") {
    return formatPrice(priceCrc, "CRC", "es-CR");
  }
  const priceUsd = Math.round(priceCrc / crcPerUsd);
  return formatPrice(priceUsd, "USD", "en-US");
}

export function typeLabel(type: PropertyType, locale: { filters: Record<string, string> }) {
  return locale.filters[type];
}

export function provinceName(slug: string) {
  return provinces.find((province) => province.slug === slug)?.name ?? slug;
}

export function zoneName(slug: string) {
  return zones.find((zone) => zone.slug === slug)?.name ?? slug;
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function getYouTubeEmbedUrl(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") videoId = url.searchParams.get("v") ?? "";
      if (url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/").filter(Boolean)[1] ?? "";
      }
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? `https://www.youtube.com/embed/${videoId}` : "";
  } catch {
    return "";
  }
}
