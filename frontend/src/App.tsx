import { useEffect, useMemo, useState } from "react";
import { Bath, BedDouble, Building2, ExternalLink, LockKeyhole, MapPin, MessageCircle, Ruler, Search, X } from "lucide-react";

type Translation = { title: string; summary: string; description: string };
type Property = {
  id: number; slug: string; province: string; zone: string; type: "house" | "lot" | "farm";
  price: number; areaM2: number; bedrooms: number; bathrooms: number; featured: boolean;
  coverImage: string; images: string[]; youtubeUrl: string; features: string[];
  translations: Record<string, Translation>;
};

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || `${API_URL}/es/admin/login`;
const provinceNames: Record<string, string> = {
  "san-jose": "San José", alajuela: "Alajuela", cartago: "Cartago", heredia: "Heredia",
  guanacaste: "Guanacaste", puntarenas: "Puntarenas", limon: "Limón",
};
const labels = {
  es: { properties: "Propiedades", contact: "Contacto", admin: "Administrar", eyebrow: "Bienes raíces en Costa Rica", title: "Casas, lotes y fincas para compradores locales e internacionales", body: "Explore oportunidades por provincia y contacte directamente por WhatsApp.", search: "Buscar", all: "Todas", results: "propiedades", details: "Ver detalles", loading: "Cargando propiedades...", error: "No se pudo conectar con el servidor.", retry: "Reintentar", close: "Cerrar", area: "Área", bedrooms: "Habitaciones", bathrooms: "Baños" },
  en: { properties: "Properties", contact: "Contact", admin: "Admin", eyebrow: "Real estate in Costa Rica", title: "Homes, lots and farms for local and international buyers", body: "Explore opportunities by province and contact us directly through WhatsApp.", search: "Search", all: "All", results: "properties", details: "View details", loading: "Loading properties...", error: "Unable to connect to the server.", retry: "Retry", close: "Close", area: "Area", bedrooms: "Bedrooms", bathrooms: "Bathrooms" },
};

function money(crc: number, locale: "es" | "en", rate: number) {
  return locale === "es"
    ? new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", maximumFractionDigits: 0 }).format(crc)
    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Math.round(crc / rate));
}

export function App() {
  const [locale, setLocale] = useState<"es" | "en">("es");
  const [properties, setProperties] = useState<Property[]>([]);
  const [rate, setRate] = useState(520);
  const [province, setProvince] = useState("");
  const [type, setType] = useState("");
  const [selected, setSelected] = useState<Property | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const t = labels[locale];

  async function load() {
    setStatus("loading");
    try {
      const response = await fetch(`${API_URL}/api/properties`);
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      setProperties(data.properties ?? []);
      setRate(data.exchangeRate ?? 520);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => { void load(); }, []);
  const visible = useMemo(() => properties.filter((item) => (!province || item.province === province) && (!type || item.type === type)), [properties, province, type]);
  const provinces = [...new Set(properties.map((item) => item.province))].sort();

  return <div className="site-shell">
    <header className="topbar"><div className="topbar-inner">
      <a className="brand-lockup" href="#top"><span className="brand-mark">CR</span><span className="brand-name"><strong>Costa Rica Realty</strong><span>Casas, lotes y fincas</span></span></a>
      <nav><a href="#properties"><Building2 size={16}/>{t.properties}</a><a href="https://wa.me/50683335665"><MessageCircle size={16}/>{t.contact}</a></nav>
      <div className="tools"><button className={locale === "es" ? "active" : ""} onClick={() => setLocale("es")}>ES</button><button className={locale === "en" ? "active" : ""} onClick={() => setLocale("en")}>EN</button><a className="admin-link" href={ADMIN_URL}><LockKeyhole size={15}/>{t.admin}<ExternalLink size={13}/></a></div>
    </div></header>
    <main id="top">
      <section className="hero"><div className="hero-inner"><p className="eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p>{t.body}</p><a className="primary" href="#properties"><Search size={18}/>{t.search}</a></div></section>
      <section className="filters" id="properties"><label><span>{locale === "es" ? "Provincia" : "Province"}</span><select value={province} onChange={(e) => setProvince(e.target.value)}><option value="">{t.all}</option>{provinces.map((item) => <option key={item} value={item}>{provinceNames[item] ?? item}</option>)}</select></label><label><span>{locale === "es" ? "Tipo" : "Type"}</span><select value={type} onChange={(e) => setType(e.target.value)}><option value="">{t.all}</option><option value="house">{locale === "es" ? "Casa" : "House"}</option><option value="lot">{locale === "es" ? "Lote" : "Lot"}</option><option value="farm">{locale === "es" ? "Finca" : "Farm"}</option></select></label><strong>{visible.length} {t.results}</strong></section>
      {status === "loading" && <div className="state">{t.loading}</div>}
      {status === "error" && <div className="state error"><p>{t.error}</p><button className="primary" onClick={load}>{t.retry}</button></div>}
      {status === "ready" && <section className="grid">{visible.map((property) => { const tr = property.translations[locale] ?? property.translations.es; return <article className="card" key={property.id}><button className="image-button" onClick={() => setSelected(property)}><img src={property.coverImage} alt={tr.title}/>{property.featured && <span className="badge">Featured</span>}</button><div className="card-body"><p className="price">{money(property.price, locale, rate)}</p><h2>{tr.title}</h2><p>{tr.summary}</p><div className="meta"><span><MapPin size={15}/>{provinceNames[property.province] ?? property.province}</span><span><Ruler size={15}/>{property.areaM2.toLocaleString()} m²</span></div><div className="actions"><button className="secondary" onClick={() => setSelected(property)}>{t.details}</button><a className="whatsapp" href={`https://wa.me/50683335665?text=${encodeURIComponent(`Hola, quiero información sobre: ${tr.title}`)}`}><MessageCircle size={17}/>WhatsApp</a></div></div></article>;})}</section>}
    </main>
    <footer>Costa Rica Realty · WhatsApp +506 8333-5665</footer>
    {selected && (() => { const tr = selected.translations[locale] ?? selected.translations.es; return <div className="modal-backdrop" onClick={() => setSelected(null)}><article className="modal" onClick={(e) => e.stopPropagation()}><button className="close" onClick={() => setSelected(null)} aria-label={t.close}><X/></button><div className="gallery">{selected.images.map((image) => <img key={image} src={image} alt={tr.title}/>)}</div><div className="modal-content"><p className="price">{money(selected.price, locale, rate)}</p><h2>{tr.title}</h2><p>{tr.description}</p><div className="details"><span><Ruler/>{t.area}: {selected.areaM2.toLocaleString()} m²</span>{selected.bedrooms > 0 && <span><BedDouble/>{t.bedrooms}: {selected.bedrooms}</span>}{selected.bathrooms > 0 && <span><Bath/>{t.bathrooms}: {selected.bathrooms}</span>}</div><a className="whatsapp wide" href={`https://wa.me/50683335665?text=${encodeURIComponent(`Hola, quiero información sobre: ${tr.title}`)}`}><MessageCircle/>WhatsApp</a></div></article></div>; })()}
  </div>;
}
